'use client'

import React, { useEffect, useState } from "react"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, MapPin, User, Plus, LogOut, Layout, FileEdit, Sparkles, Bot, Image as ImageIcon, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { RequireAdminAuth, useAdminAuth } from '@/lib/admin-auth'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: Home },
  { name: 'Homepage', href: '/admin/homepage', icon: Layout },
  { name: 'All Places', href: '/admin/places', icon: MapPin },
  { name: 'Highlights', href: '/admin/highlights', icon: Sparkles },
  { name: 'Agents', href: '/admin/agents', icon: Bot },
  { name: 'Drafts', href: '/admin/drafts', icon: FileEdit },
  { name: 'Images', href: '/admin/images', icon: ImageIcon },
  { name: 'About Page', href: '/admin/about', icon: User },
]

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname()
  const { logout } = useAdminAuth()
  const [pendingCount, setPendingCount] = useState(0)
  // Below md the sidebar is an off-canvas drawer opened from the top bar.
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    fetch('/api/admin/drafts/count')
      .then(r => r.json())
      .then(d => setPendingCount(d.count ?? 0))
      .catch(() => {})
  }, [pathname])

  const handleLogout = () => {
    logout()
  }

  return (
    <RequireAdminAuth>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
        <aside
          className={cn(
            'fixed left-0 top-0 z-50 h-screen w-64 border-r border-border bg-background transition-transform duration-200 md:z-40 md:translate-x-0',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center border-b border-border px-6">
              <Link href="/admin" className="text-lg font-medium">
                Admin Panel
              </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-3 py-4">
              {navigation.map((item) => {
                const isActive = pathname === item.href ||
                  (item.href !== '/admin' && pathname.startsWith(item.href))

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                    {item.href === '/admin/drafts' && pendingCount > 0 && (
                      <span className="ml-auto rounded-full bg-foreground px-1.5 py-0.5 text-xs text-background">
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                )
              })}
            </nav>

            {/* Footer */}
            <div className="border-t border-border p-3 space-y-2">
              <Button asChild className="w-full justify-start bg-transparent" variant="outline">
                <Link href="/admin/places/new" onClick={() => setMobileOpen(false)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Place
                </Link>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-muted-foreground"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
              <Link 
                href="/" 
                target="_blank"
                className="block text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                View Site
              </Link>
            </div>
          </div>
        </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 md:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/admin" className="text-base font-medium">
            Admin Panel
          </Link>
        </header>
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
    </RequireAdminAuth>
  )
}
