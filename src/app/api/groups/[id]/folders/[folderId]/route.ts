import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/groups/[id]/folders/[folderId] - Get single group folder
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; folderId: string }> }
) {
  try {
    const { folderId } = await params
    const folder = await db.groupFolder.findUnique({
      where: { id: folderId },
    })
    if (!folder) {
      return NextResponse.json({ error: 'ไม่พบโฟลเดอร์' }, { status: 404 })
    }
    return NextResponse.json(folder)
  } catch (error) {
    console.error('Error fetching group folder:', error)
    return NextResponse.json({ error: 'Failed to fetch group folder' }, { status: 500 })
  }
}

// PUT /api/groups/[id]/folders/[folderId] - Rename group folder
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; folderId: string }> }
) {
  try {
    const { id, folderId } = await params
    const body = await request.json()
    const { name, userId } = body

    if (!name || !userId) {
      return NextResponse.json({ error: 'name and userId are required' }, { status: 400 })
    }

    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })
    if (!member) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
    }

    const folder = await db.groupFolder.update({
      where: { id: folderId },
      data: { name: name.trim() },
    })

    return NextResponse.json(folder)
  } catch (error) {
    console.error('Error updating group folder:', error)
    return NextResponse.json({ error: 'Failed to update group folder' }, { status: 500 })
  }
}

// DELETE /api/groups/[id]/folders/[folderId] - Delete group folder
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; folderId: string }> }
) {
  try {
    const { id, folderId } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })
    if (!member || (member.role !== 'owner' && member.role !== 'admin')) {
      return NextResponse.json({ error: 'คุณไม่มีสิทธิ์ลบโฟลเดอร์' }, { status: 403 })
    }

    await db.groupFolder.delete({ where: { id: folderId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting group folder:', error)
    return NextResponse.json({ error: 'Failed to delete group folder' }, { status: 500 })
  }
}
