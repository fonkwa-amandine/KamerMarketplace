import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that are public — everyone can access
const PUBLIC_PATHS = ['/', '/auth/login', '/auth/register'];

// Routes that guests see in "limited" mode (home page shows teaser only)
// Full access requires authentication.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('firebase_token')?.value;

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith('/auth/')
  );

  if (!isPublic && !token) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Apply to everything except Next.js internals and static files
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|images).*)'],
};
