import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { updateSession } from "@/lib/supabase/middleware";

const intlMiddleware = createIntlMiddleware(routing);

const PROTECTED_PREFIXES = ["/studio", "/compte", "/en/studio", "/en/account"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Refresh Supabase session on every request (server components need current cookies).
  const { supabaseResponse, user } = await updateSession(request);

  // 2. Gate protected routes before locale rewriting runs.
  if (isProtected(pathname) && !user) {
    const signInUrl = new URL("/connexion", request.url);
    signInUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 3. Hand off to next-intl for locale routing; preserve cookies we just set.
  const intlResponse = intlMiddleware(request);
  for (const cookie of supabaseResponse.cookies.getAll()) {
    intlResponse.cookies.set(cookie);
  }
  return intlResponse;
}

export const config = {
  matcher: [
    // Skip Next internals, static files, and api routes.
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|css|js|woff2?)$).*)",
  ],
};
