import { cookies } from 'next/headers'

const COOKIE_NAME = 'restaurant_auth'
const ONE_WEEK = 60 * 60 * 24 * 7

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET
  if (!secret) throw new Error('SESSION_SECRET is missing')
  return secret
}

export function verifySession(session: string | undefined) {
  const secret = process.env.SESSION_SECRET
  return Boolean(secret && session && session === secret)
}

export async function setAuthCookie() {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, getSessionSecret(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ONE_WEEK,
  })
}

export { COOKIE_NAME }
