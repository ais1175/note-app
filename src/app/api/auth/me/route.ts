import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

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
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        membership: {
          select: {
            tier: true,
            startedAt: true,
            expiresAt: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'ไม่พบผู้ใช้' },
        { status: 404 }
      )
    }

    // Get usage counts
    const folderCount = await db.folder.count({
      where: { userId },
    })
    const noteCount = await db.note.count({
      where: { userId },
    })

    return NextResponse.json({
      ...user,
      usage: { folders: folderCount, notes: noteCount },
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'การดึงข้อมูลล้มเหลว' },
      { status: 500 }
    )
  }
}
