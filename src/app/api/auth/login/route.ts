import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'กรุณากรอกอีเมลและรหัสผ่าน' },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        password: true,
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

    if (!user || !user.password) {
      return NextResponse.json(
        { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
        { status: 401 }
      )
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return NextResponse.json(
        { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
        { status: 401 }
      )
    }

    const { password: _pw, ...safeUser } = user
    void _pw

    return NextResponse.json(safeUser)
  } catch (error) {
    console.error('Error logging in:', error)
    return NextResponse.json(
      { error: 'การเข้าสู่ระบบล้มเหลว' },
      { status: 500 }
    )
  }
}
