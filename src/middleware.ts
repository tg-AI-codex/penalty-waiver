import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from '@/i18n/routing';
import { SESSION_COOKIE_NAME } from '@/lib/session-cookie';

const intlMiddleware = createMiddleware(routing);

const PROTECTED_PATTERNS = [/^\/(en|zh-CN|zh-TW)\/dashboard(\/|$)/];
const AUTH_PATTERNS = [/^\/(en|zh-CN|zh-TW)\/(login|register)(\/|$)/];

function localeFromPath(pathname: string): string {
  const match = pathname.match(/^\/(en|zh-CN|zh-TW)(?:\/|$)/);
  return match ? match[1] : routing.defaultLocale;
}

export function middleware(request: NextRequest) {
  const response = intlMiddleware(request);

  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  if (PROTECTED_PATTERNS.some((re) => re.test(pathname)) && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = `/${localeFromPath(pathname)}/login`;
    return NextResponse.redirect(url);
  }

  if (AUTH_PATTERNS.some((re) => re.test(pathname)) && hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = `/${localeFromPath(pathname)}/dashboard`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
