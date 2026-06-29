import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const AUTH_COOKIE_NAMES = ['auth_token', 'refresh_token', 'user_roles', 'user_data'];

function clearAuthCookies(response: NextResponse) {
  AUTH_COOKIE_NAMES.forEach((name) => {
    response.cookies.set(name, '', {
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });
  });
}

function isJwtUsable(token?: string) {
  if (!token) return false;

  try {
    const [, payload] = token.split('.');
    if (!payload) return false;

    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(normalizedPayload));

    if (claims.type === 'refresh') return false;
    if (typeof claims.exp !== 'number') return false;

    return claims.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get token and roles from cookies
  const token = request.cookies.get('auth_token')?.value;
  const userRolesStr = request.cookies.get('user_roles')?.value;
  
  // Parse roles from cookie
  let userRoles: string[] = [];
  try {
    userRoles = userRolesStr ? JSON.parse(userRolesStr) : [];
  } catch (e) {
    console.error('Error parsing user roles:', e);
  }
  
  // Public routes that don't require authentication
  const publicRoutes = ['/auth/sign-in'];
  const hasUsableToken = isJwtUsable(token);

  if (token && !hasUsableToken) {
    const response = publicRoutes.includes(pathname)
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/auth/sign-in', request.url));
    clearAuthCookies(response);
    return response;
  }
  
  // If user is not authenticated and trying to access protected routes
  if (!hasUsableToken && !publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/auth/sign-in', request.url));
  }
  
  // If user is authenticated and trying to access auth routes
  if (hasUsableToken && publicRoutes.includes(pathname)) {
    // Redirect to appropriate dashboard based on user role
    if (userRoles.includes('admin')) {
      return NextResponse.redirect(new URL('/admin', request.url));
    } else if (userRoles.includes('user')) {
      return NextResponse.redirect(new URL('/user', request.url));
    } else {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }
  
  // Role-based access control
  if (hasUsableToken) {
    // User trying to access admin routes (only if not admin)
    if (userRoles.includes('user') && !userRoles.includes('admin') && pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/user', request.url));
    }
    
    // Note: Admin can access both /admin and /user routes
    // This allows admin to switch between admin and user views
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
