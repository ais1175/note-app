import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId || typeof userId !== 'string') {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Simulate OAuth connection — in production this would exchange an auth code
    // for access/refresh tokens and store them securely
    const mockConnection = {
      connected: true,
      userId,
      connectedAt: new Date().toISOString(),
      accountEmail: 'user@gmail.com',
      tokenExpiry: new Date(Date.now() + 3600 * 1000).toISOString(),
    }

    return NextResponse.json({
      success: true,
      message: 'เชื่อมต่อ Google Drive สำเร็จ',
      connection: mockConnection,
    })
  } catch (error) {
    console.error('Error connecting Google Drive:', error)
    return NextResponse.json({ error: 'Failed to connect Google Drive' }, { status: 500 })
  }
}
