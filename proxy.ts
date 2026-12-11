import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

// Next.js 16 renamed the middleware file convention to "proxy"; this file is
// the middleware layer. It protects every /admin page (except the login
// screen) and every /api/admin endpoint: admin pages redirect to the login
// screen, admin APIs answer with 401 JSON. Auth endpoints (/api/auth/*) are
// not part of /api/admin and stay public, as does /api/review-logs
// (key-gated in its own handler).
const PUBLIC_ADMIN_PATHS = new Set(["/admin/login"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!isAdminApi && !isAdminPage) return NextResponse.next();

  if (isAdminPage && PUBLIC_ADMIN_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const session = await verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value
  );
  if (session) return NextResponse.next();

  if (isAdminApi) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
