import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { password } = await request.json()

  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminPassword) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  if (password === adminPassword) {
    // Password verified - client will store auth state in localStorage
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
}
