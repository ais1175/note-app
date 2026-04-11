import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { mockFileContents } from '../files/route'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, fileId, folderId } = body

    if (!userId || typeof userId !== 'string') {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }
    if (!fileId || typeof fileId !== 'string') {
      return NextResponse.json({ error: 'fileId is required' }, { status: 400 })
    }

    // Look up mock content by fileId
    const content = mockFileContents[fileId]
    if (!content) {
      return NextResponse.json(
        { error: 'ไม่พบไฟล์ที่ต้องการนำเข้า หรือไม่รองรับรูปแบบไฟล์นี้' },
        { status: 404 }
      )
    }

    // Derive title from content (first line, cleaned up)
    const title = content
      .split('\n')[0]
      .replace(/[=#\-*\u{1F4CC}\u{1F4DD}\u{1F389}\u{1F4A1}\u{1F35C}\u{1F4E1}\u{1F4D6}\u{1F3AF}\u{1F3C0}\u{1F9F3}\u{1F4DD}\u{1F4CC}]/gu, '')
      .trim()

    // Check membership limit if user is logged in
    if (userId) {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: { membership: { select: { tier: true } } },
      })
      const tier = user?.membership?.tier || 'free'
      const tierLimits: Record<string, number> = {
        free: 20,
        pro: 200,
        premium: 999,
      }
      const maxNotes = tierLimits[tier] || 20
      const noteCount = await db.note.count({ where: { userId } })
      if (noteCount >= maxNotes) {
        return NextResponse.json(
          { error: `โน้ตเต็มจำนวนแล้ว (${maxNotes}) — อัปเกรดเป็นสมาชิกเพื่อเพิ่มจำนวน` },
          { status: 403 }
        )
      }
    }

    // Calculate next order
    const maxOrder = await db.note.count({
      where: { folderId: folderId || null },
    })

    // Create the note in the database
    const note = await db.note.create({
      data: {
        title,
        content,
        folderId: folderId || null,
        order: maxOrder,
        userId: userId || null,
      },
    })

    return NextResponse.json({
      success: true,
      message: `นำเข้าไฟล์ "${title}" สำเร็จ`,
      note,
    }, { status: 201 })
  } catch (error) {
    console.error('Error importing Google Drive file:', error)
    return NextResponse.json({ error: 'Failed to import file' }, { status: 500 })
  }
}
