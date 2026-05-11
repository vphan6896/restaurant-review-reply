import { NextResponse } from 'next/server'
import { setAuthCookie } from '@/lib/auth'
import { rateLimit } from '@/lib/rateLimit'

function getIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function POST(req: Request) {
  const ip = getIp(req)
  const limited = rateLimit(`login:${ip}`, 8, 60_000)

  if (!limited.allowed) {
    return NextResponse.json({ error: 'Too many attempts. Try again soon.' }, { status: 429 })
  }

  let password = ''

  try {
    const body = await req.json()
    password = String(body.password || '')
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (!process.env.SITE_PASSWORD) {
    return NextResponse.json({ error: 'SITE_PASSWORD is missing.' }, { status: 500 })
  }

  if (password !== process.env.SITE_PASSWORD) {
    return NextResponse.json({ error: 'Invalid password.' }, { status: 401 })
  }

  await setAuthCookie()
  return NextResponse.json({ success: true })
}
