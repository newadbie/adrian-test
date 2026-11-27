import { NextRequest, NextResponse } from 'next/server';
import { isValidSessionToken } from '@/lib/auth';

export async function proxy(request: NextRequest) {
  if (await isValidSessionToken(request.cookies.get('site_session')?.value)) {
    return NextResponse.next();
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)'],
};
