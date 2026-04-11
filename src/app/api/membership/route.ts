import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Membership tier limits
const TIER_LIMITS: Record<string, { maxFolders: number; maxNotes: number; maxNoteLength: number; themes: boolean; export: boolean }> = {
  free: { maxFolders: 5, maxNotes: 20, maxNoteLength: 500, themes: false, export: false },
  pro: { maxFolders: 50, maxNotes: 200, maxNoteLength: 5000, themes: true, export: false },
  premium: { maxFolders: 999, maxNotes: 999, maxNoteLength: 50000, themes: true, export: true },
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'ไม่พบผู้ใช้' },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        membership: {
          select: { tier: true, startedAt: true, expiresAt: true },
        },
      },
    })

    if (!user?.membership) {
      return NextResponse.json(
        { error: 'ไม่พบข้อมูลสมาชิก' },
        { status: 404 }
      )
    }

    const tier = user.membership.tier || 'free'
    const limits = TIER_LIMITS[tier] || TIER_LIMITS.free

    const folderCount = await db.folder.count({ where: { userId } })
    const noteCount = await db.note.count({ where: { userId } })

    return NextResponse.json({
      tier,
      startedAt: user.membership.startedAt,
      expiresAt: user.membership.expiresAt,
      limits,
      usage: {
        folders: folderCount,
        notes: noteCount,
        folderPercent: Math.round((folderCount / limits.maxFolders) * 100),
        notePercent: Math.round((noteCount / limits.maxNotes) * 100),
      },
    })
  } catch (error) {
    console.error('Error fetching membership:', error)
    return NextResponse.json(
      { error: 'การดึงข้อมูลล้มเหลว' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { userId, tier } = body

    if (!userId || !tier) {
      return NextResponse.json(
        { error: 'ข้อมูลไม่ครบถ้วน' },
        { status: 400 }
      )
    }

    if (!['free', 'pro', 'premium'].includes(tier)) {
      return NextResponse.json(
        { error: 'ระดับสมาชิกไม่ถูกต้อง' },
        { status: 400 }
      )
    }

    const membership = await db.membership.upsert({
      where: { userId },
      create: {
        userId,
        tier,
        expiresAt: tier !== 'free' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
      },
      update: {
        tier,
        startedAt: new Date(),
        expiresAt: tier !== 'free' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
      },
    })

    return NextResponse.json(membership)
  } catch (error) {
    console.error('Error updating membership:', error)
    return NextResponse.json(
      { error: 'การอัปเดตล้มเหลว' },
      { status: 500 }
    )
  }
}
