import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const memberships = await db.groupMember.findMany({
      where: { userId },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            icon: true,
            createdBy: true,
            createdAt: true,
            updatedAt: true,
            _count: {
              select: { members: true, folders: true },
            },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    })

    const groups = memberships.map((m) => ({
      ...m.group,
      memberRole: m.role,
    }))

    return NextResponse.json(groups)
  } catch (error) {
    console.error('Error fetching groups:', error)
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, icon, userId } = body

    if (!name || !userId) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อกลุ่ม' }, { status: 400 })
    }

    // Check user exists
    const user = await db.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'ไม่พบผู้ใช้' }, { status: 404 })
    }

    // Check group limit (max 10 groups per user)
    const ownedCount = await db.group.count({ where: { createdBy: userId } })
    const memberCount = await db.groupMember.count({
      where: { userId },
    })
    const totalGroups = Math.max(ownedCount, memberCount)
    if (totalGroups >= 10) {
      return NextResponse.json({ error: 'คุณเป็นสมาชิกกลุ่มครบจำนวนแล้ว (สูงสุด 10 กลุ่ม)' }, { status: 403 })
    }

    const group = await db.group.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        icon: icon || '👥',
        createdBy: userId,
        members: {
          create: {
            userId,
            role: 'owner',
          },
        },
      },
      include: {
        _count: {
          select: { members: true, folders: true },
        },
      },
    })

    return NextResponse.json(group, { status: 201 })
  } catch (error) {
    console.error('Error creating group:', error)
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 })
  }
}
