import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/groups/[id]/invite - Invite a member by email
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { email, role, userId } = body

    if (!email || !userId) {
      return NextResponse.json({ error: 'กรุณาระบุอีเมลและ userId' }, { status: 400 })
    }

    // Check inviter is owner or admin
    const inviter = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId } },
    })

    if (!inviter || (inviter.role !== 'owner' && inviter.role !== 'admin')) {
      return NextResponse.json({ error: 'คุณไม่มีสิทธิ์เชิญสมาชิก' }, { status: 403 })
    }

    // Find target user by email
    const targetUser = await db.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'ไม่พบผู้ใช้ที่มีอีเมลนี้' }, { status: 404 })
    }

    // Check if already a member
    const existingMember = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: id, userId: targetUser.id } },
    })

    if (existingMember) {
      return NextResponse.json({ error: 'ผู้ใช้นี้เป็นสมาชิกกลุ่มอยู่แล้ว' }, { status: 409 })
    }

    // Check member limit (max 50)
    const memberCount = await db.groupMember.count({ where: { groupId: id } })
    if (memberCount >= 50) {
      return NextResponse.json({ error: 'กลุ่มนี้มีสมาชิกครบจำนวนแล้ว (สูงสุด 50 คน)' }, { status: 403 })
    }

    // Admin can't invite as owner
    const memberRole = (inviter.role === 'owner' && role === 'owner') ? 'admin' : (role || 'member')

    const member = await db.groupMember.create({
      data: {
        groupId: id,
        userId: targetUser.id,
        role: memberRole,
        invitedBy: userId,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    })

    return NextResponse.json(member, { status: 201 })
  } catch (error) {
    console.error('Error inviting member:', error)
    return NextResponse.json({ error: 'Failed to invite member' }, { status: 500 })
  }
}
