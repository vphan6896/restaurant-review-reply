import { NextRequest, NextResponse } from 'next/server'

const COOKIE_NAME = 'restaurant_auth'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isLoginPage = pathname === '/login'
  const isLoginApi = pathname.startsWith('/api/login')
  const isPublicAsset = pathname.startsWith('/_next') || pathname === '/favicon.ico'

  if (isLoginApi || isPublicAsset) return NextResponse.next()

  const session = request.cookies.get(COOKIE_NAME)?.value
  const secret = process.env.SESSION_SECRET
  const loggedIn = Boolean(secret && session === secret)

  if (!loggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (loggedIn && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
