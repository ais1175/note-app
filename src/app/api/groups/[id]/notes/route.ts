import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/groups/[id]/notes - List group notes
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const folderId = searchParams.get('folderId')

    const notes = await db.groupNote.findMany({
      where: {
        groupId: id,
        ...(folderId ? { folderId } : { folderId: null }),
      },
      include: {
        createdBy: {
          select: { id: true, name: true, image: true },
        },
      },
      orderBy: [{ pinned: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json(notes)
  } catch (error) {
    console.error('Error fetching group notes:', error)
    return NextResponse.json({ error: 'Failed to fetch group notes' }, { status: 500 })
  }
}

// POST /api/groups/[id]/notes - Create a group note
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, content, folderId, userId } = body

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Check user is member
    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })

    if (!member) {
      return NextResponse.json({ error: 'คุณไม่ใช่สมาชิกกลุ่ม' }, { status: 403 })
    }

    const maxOrder = await db.groupNote.count({
      where: {
        groupId: id,
        folderId: folderId || null,
      },
    })

    const note = await db.groupNote.create({
      data: {
        title: title?.trim() || '',
        content: content || '',
        folderId: folderId || null,
        groupId: id,
        createdById: userId,
        order: maxOrder,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, image: true },
        },
      },
    })

    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    console.error('Error creating group note:', error)
    return NextResponse.json({ error: 'Failed to create group note' }, { status: 500 })
  }
}
