import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/groups/[id]/folders - List group folders
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check user is member
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (userId) {
      const member = await db.groupMember.findUnique({
        where: { groupId_userId: { groupId: id, userId } },
      })
      if (!member) {
        return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
      }
    }

    const folders = await db.groupFolder.findMany({
      where: { groupId: id },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })

    return NextResponse.json(folders)
  } catch (error) {
    console.error('Error fetching group folders:', error)
    return NextResponse.json({ error: 'Failed to fetch group folders' }, { status: 500 })
  }
}

// POST /api/groups/[id]/folders - Create a group folder
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, parentId, userId } = body

    if (!name || !userId) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อโฟลเดอร์' }, { status: 400 })
    }

    // Check user is member
    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })

    if (!member) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
    }

    const maxOrder = await db.groupFolder.count({
      where: { groupId: id, parentId: parentId || null },
    })

    const folder = await db.groupFolder.create({
      data: {
        name: name.trim(),
        parentId: parentId || null,
        order: maxOrder,
        groupId: id,
      },
    })

    return NextResponse.json(folder, { status: 201 })
  } catch (error) {
    console.error('Error creating group folder:', error)
    return NextResponse.json({ error: 'Failed to create group folder' }, { status: 500 })
  }
}
