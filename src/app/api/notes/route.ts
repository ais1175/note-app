import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const TIER_LIMITS: Record<string, { maxNotes: number }> = {
  free: { maxNotes: 20 },
  pro: { maxNotes: 200 },
  premium: { maxNotes: 999 },
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const folderId = searchParams.get('folderId')
    const userId = searchParams.get('userId')

    const where: Record<string, unknown> = {
      folderId: folderId || null,
    }
    if (userId) where.userId = userId

    const notes = await db.note.findMany({
      where,
      orderBy: [{ pinned: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json(notes)
  } catch (error) {
    console.error('Error fetching notes:', error)
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, content, folderId, userId } = body

    // Check membership limit if user is logged in
    if (userId) {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { membership: { select: { tier: true } } },
      })
      const tier = user?.membership?.tier || 'free'
      const limits = TIER_LIMITS[tier] || TIER_LIMITS.free
      const noteCount = await db.note.count({ where: { userId } })
      if (noteCount >= limits.maxNotes) {
        return NextResponse.json(
          { error: `โน้ตเต็มจำนวนแล้ว (${limits.maxNotes}) — อัปเกรดเป็นสมาชิกเพื่อเพิ่มจำนวน` },
          { status: 403 }
        )
      }
    }

    const maxOrder = await db.note.count({
      where: { folderId: folderId || null },
    })

    const note = await db.note.create({
      data: {
        title: title || '',
        content: content || '',
        folderId: folderId || null,
        order: maxOrder,
        userId: userId || null,
      },
    })

    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    console.error('Error creating note:', error)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}
