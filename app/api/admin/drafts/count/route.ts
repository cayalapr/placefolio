import { NextResponse } from 'next/server'
import { getPendingDraftsCount } from '@/lib/admin-data'

export async function GET() {
  const count = await getPendingDraftsCount()
  return NextResponse.json({ count })
}
