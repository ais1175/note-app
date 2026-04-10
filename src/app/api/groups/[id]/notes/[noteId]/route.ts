import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT /api/groups/[id]/notes/[noteId] - Update group note
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; noteId: string }> }
) {
  try {
    const { id, noteId } = await params
    const body = await request.json()
    const { userId, ...data } = body

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })
    if (!member) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
    }

    const updateData: Record<string, unknown> = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.content !== undefined) updateData.content = data.content
    if (data.pinned !== undefined) updateData.pinned = data.pinned

    const note = await db.groupNote.update({
      where: { id: noteId },
      data: updateData,
      include: {
        createdBy: {
          select: { id: true, name: true, image: true },
        },
      },
    })

    return NextResponse.json(note)
  } catch (error) {
    console.error('Error updating group note:', error)
    return NextResponse.json({ error: 'Failed to update group note' }, { status: 500 })
  }
}

// DELETE /api/groups/[id]/notes/[noteId] - Delete group note
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; noteId: string }> }
) {
  try {
    const { id, noteId } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })
    if (!member) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
    }

    // Only note creator, owner, or admin can delete
    const note = await db.groupNote.findUnique({
      where: { id: noteId },
      select: { createdById: true },
    })

    if (!note) {
      return NextResponse.json({ error: 'ไม่พบโน้ต' }, { status: 404 })
    }

    if (note.createdById !== userId && member.role !== 'owner' && member.role !== 'admin') {
      return NextResponse.json({ error: 'คุณไม่มีสิทธิ์ลบโน้ตนี้' }, { status: 403 })
    }

    await db.groupNote.delete({ where: { id: noteId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting group note:', error)
    return NextResponse.json({ error: 'Failed to delete group note' }, { status: 500 })
  }
}
