import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId || typeof userId !== 'string') {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Simulate revoking OAuth tokens — in production this would revoke
    // the access/refresh tokens and remove stored credentials
    const disconnection = {
      connected: false,
      userId,
      disconnectedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      message: 'ตัดการเชื่อมต่อ Google Drive แล้ว',
      disconnection,
    })
  } catch (error) {
    console.error('Error disconnecting Google Drive:', error)
    return NextResponse.json({ error: 'Failed to disconnect Google Drive' }, { status: 500 })
  }
}
