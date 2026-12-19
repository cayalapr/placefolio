import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { setAdminCookie } from '@/lib/admin-session'

export async function POST(request: Request) {
  const { password } = await request.json().catch(() => ({ password: '' }))
  const adminPassword = process.env.ADMIN_PASSWORD

  if (!adminPassword) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  const a = Buffer.from(String(password ?? ''))
  const b = Buffer.from(adminPassword)
  if (a.length === b.length && timingSafeEqual(a, b)) {
    await setAdminCookie()
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
}
