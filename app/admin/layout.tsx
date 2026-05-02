import React from 'react'
import type { Metadata } from 'next'
import { AdminAuthProvider } from '@/lib/admin-auth'

export const metadata: Metadata = {
  title: 'Admin Panel | My Places',
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>
}
