import { accessFor, canEnterStudio } from "@/lib/auth/access";
import { routing } from "@/lib/i18n/routing";
import { updateSession } from "@/lib/supabase/middleware";
import createIntlMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";

const intlMiddleware = createIntlMiddleware(routing);

export async function middleware(request: NextRequest) {
  const access = accessFor(request.nextUrl.pathname);
  const { supabaseResponse, user, supabase } = await updateSession(request);
  let response: NextResponse;
  if (access !== "public" && !user) {
    const url = request.nextUrl.clone();
    url.pathname = url.pathname.startsWith("/en/") ? "/en/connexion" : "/connexion";
    url.search = "";
    response = NextResponse.redirect(url, 303);
  } else if (access === "staff" && user) {
    const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    response = canEnterStudio(data?.role)
      ? intlMiddleware(request)
      : new NextResponse(null, { status: 403 });
  } else {
    response = intlMiddleware(request);
  }
  const cookies = supabaseResponse.cookies.getAll();
  for (const cookie of cookies) response.cookies.set(cookie);
  if (access !== "public" || cookies.length)
    response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    // Skip Next internals, static files, and api routes.
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|css|js|woff2?)$).*)",
  ],
};
