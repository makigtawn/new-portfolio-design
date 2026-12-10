import { databaseUrl } from "@/src/lib/database-config";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/src/lib/auth/session";

// Next.js 16 Proxy is the request guard convention that replaces middleware.ts.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  try {
    databaseUrl();
  } catch {
    const headers = { "Cache-Control": "no-store", "Retry-After": "60" };
    if (path.startsWith("/api/"))
      return NextResponse.json(
        {
          error:
            "Website database is not configured. Contact the administrator.",
        },
        { status: 503, headers },
      );
    return new NextResponse(
      '<!doctype html><html lang="en"><head><title>Website temporarily unavailable</title></head><body><main><h1>Website temporarily unavailable</h1><p>The website database is not configured. Please try again later.</p><p>Administrator: configure DATABASE_URL on the server and restart the application.</p></main></body></html>',
      {
        status: 503,
        headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
      },
    );
  }
  if (!path.startsWith("/admin") && !path.startsWith("/api/admin/"))
    return NextResponse.next();
  if (path === "/admin/login" || path === "/api/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (token && (await verifyAdminToken(token))) return NextResponse.next();

  if (path.startsWith("/api/admin/")) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("returnTo", path);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
