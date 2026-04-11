import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/groups/[id]/members - List all members
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const members = await db.groupMember.findMany({
      where: { groupId: id },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
        inviter: {
          select: { id: true, name: true },
        },
      },
      orderBy: { joinedAt: 'asc' },
    })

    return NextResponse.json(members)
  } catch (error) {
    console.error('Error fetching members:', error)
    return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 })
  }
}

// DELETE /api/groups/[id]/members/[userId] - Remove a member
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId: targetUserId } = await params
    const { searchParams } = new URL(request.url)
    const operatorId = searchParams.get('operatorId')

    if (!operatorId) {
      return NextResponse.json({ error: 'operatorId is required' }, { status: 400 })
    }

    // Check operator is owner or admin
    const operator = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId: operatorId } },
    })

    if (!operator || (operator.role !== 'owner' && operator.role !== 'admin')) {
      return NextResponse.json({ error: 'คุณไม่มีสิทธิ์ลบสมาชิก' }, { status: 403 })
    }

    // Can't remove owner
    const target = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId: targetUserId } },
    })

    if (!target) {
      return NextResponse.json({ error: 'ไม่พบสมาชิก' }, { status: 404 })
    }

    if (target.role === 'owner') {
      return NextResponse.json({ error: 'ไม่สามารถลบเจ้าของกลุ่มได้' }, { status: 403 })
    }

    // Admin can't remove another admin (only owner can)
    if (operator.role === 'admin' && target.role === 'admin') {
      return NextResponse.json({ error: 'แอดมินไม่สามารถลบแอดมินอื่นได้' }, { status: 403 })
    }

    await db.groupMember.delete({
      where: { id: target.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing member:', error)
    return NextResponse.json({ error: 'Failed to remove member' }, { status: 500 })
  }
}

// PUT /api/groups/[id]/members/[userId] - Update member role
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId: targetUserId } = await params
    const body = await request.json()
    const { role, operatorId } = body

    if (!role || !operatorId) {
      return NextResponse.json({ error: 'role and operatorId are required' }, { status: 400 })
    }

    // Only owner can change roles
    const operator = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId: operatorId } },
    })

    if (!operator || operator.role !== 'owner') {
      return NextResponse.json({ error: 'เจ้าของกลุ่มเท่านั้นที่เปลี่ยนบทบาทได้' }, { status: 403 })
    }

    const target = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId: targetUserId } },
    })

    if (!target) {
      return NextResponse.json({ error: 'ไม่พบสมาชิก' }, { status: 404 })
    }

    if (target.role === 'owner') {
      return NextResponse.json({ error: 'ไม่สามารถเปลี่ยนบทบาทเจ้าของกลุ่มได้' }, { status: 403 })
    }

    if (role !== 'admin' && role !== 'member') {
      return NextResponse.json({ error: 'บทบาทไม่ถูกต้อง' }, { status: 400 })
    }

    const updated = await db.groupMember.update({
      where: { id: target.id },
      data: { role },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating member role:', error)
    return NextResponse.json({ error: 'Failed to update member role' }, { status: 500 })
  }
}
