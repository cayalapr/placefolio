'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function loginAction(formData: FormData) {
  const password = formData.get('password') as string
  const adminPassword = process.env.ADMIN_PASSWORD

  console.log('[v0] Login action - ADMIN_PASSWORD exists:', !!adminPassword)
  console.log('[v0] Login action - Password match:', password === adminPassword)

  if (!adminPassword) {
    return { error: 'Server configuration error' }
  }

  if (password === adminPassword) {
    const cookieStore = await cookies()
    
    console.log('[v0] Login action - Setting cookie admin_authenticated=true')
    
    // Set authentication cookie
    cookieStore.set('admin_authenticated', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    console.log('[v0] Login action - Cookie set, redirecting to /admin')

    // Server-side redirect ensures cookie is set before navigation
    redirect('/admin')
  }

  return { error: 'Invalid password' }
}
