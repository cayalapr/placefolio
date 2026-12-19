'use client'

import React, { createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Admin auth is enforced on the server: middleware checks a signed httpOnly cookie and every
 * admin read/write goes through requireAdmin(). This client context only drives login/logout UI.
 */
interface AdminAuthContextType {
  login: (password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null)

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  const login: AdminAuthContextType['login'] = async (password) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      return res.ok && data.success
        ? { success: true }
        : { success: false, error: data.error || 'Invalid password' }
    } catch {
      return { success: false, error: 'An error occurred' }
    }
  }

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return <AdminAuthContext.Provider value={{ login, logout }}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return context
}

/** Kept for existing call sites; the server already blocked unauthenticated requests. */
export function RequireAdminAuth({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
