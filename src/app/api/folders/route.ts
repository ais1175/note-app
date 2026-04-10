import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

const TIER_LIMITS: Record<string, { maxFolders: number }> = {
  free: { maxFolders: 5 },
  pro: { maxFolders: 50 },
  premium: { maxFolders: 999 },
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    const folders = await db.folder.findMany({
      where: userId ? { userId } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
    return NextResponse.json(folders)
  } catch (error) {
    console.error('Error fetching folders:', error)
    return NextResponse.json({ error: 'Failed to fetch folders' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, parentId, userId } = body

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    // Check membership limit if user is logged in
    if (userId) {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { membership: { select: { tier: true } } },
      })
      const tier = user?.membership?.tier || 'free'
      const limits = TIER_LIMITS[tier] || TIER_LIMITS.free
      const folderCount = await db.folder.count({ where: { userId } })
      if (folderCount >= limits.maxFolders) {
        return NextResponse.json(
          { error: `โฟลเดอร์เต็มจำนวนแล้ว (${limits.maxFolders}) — อัปเกรดเป็นสมาชิกเพื่อเพิ่มจำนวน` },
          { status: 403 }
        )
      }
    }

    const maxOrder = await db.folder.count({
      where: { parentId: parentId || null },
    })

    const folder = await db.folder.create({
      data: {
        name,
        parentId: parentId || null,
        order: maxOrder,
        userId: userId || null,
      },
    })

    return NextResponse.json(folder, { status: 201 })
  } catch (error) {
    console.error('Error creating folder:', error)
    return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 })
  }
}
