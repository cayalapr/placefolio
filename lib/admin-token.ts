/**
 * Admin session: an httpOnly cookie holding `<expiry>.<hmac>`.
 * The HMAC is keyed with ADMIN_SESSION_SECRET (falls back to ADMIN_PASSWORD),
 * so the cookie can't be forged without the server secret.
 * Uses Web Crypto so the same verifier works in middleware.
 */
export const ADMIN_COOKIE = 'admin_session'
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || ''
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('')
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function createSessionToken(): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS
  return `${expires}.${await sign(String(expires))}`
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token || !secret()) return false
  const [expires, sig] = token.split('.')
  if (!expires || !sig || Number(expires) < Date.now() / 1000) return false
  return safeEqual(sig, await sign(expires))
}

