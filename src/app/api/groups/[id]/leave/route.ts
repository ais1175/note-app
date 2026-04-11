import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/groups/[id]/leave - Leave a group
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const membership = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })

    if (!membership) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 404 })
    }

    if (membership.role === 'owner') {
      return NextResponse.json(
        { error: 'เจ้าของกลุ่มไม่สามารถออกจากกลุ่มได้ กรุณาโอนย ownership หรือลบกลุ่ม' },
        { status: 403 }
      )
    }

    await db.groupMember.delete({
      where: { id: membership.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error leaving group:', error)
    return NextResponse.json({ error: 'Failed to leave group' }, { status: 500 })
  }
}
