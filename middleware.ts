/**
 * Live data mode only: send visitors without a session cookie from the signed-in areas to /login.
 * The cookie's validity is checked by Resolve Core on every BFF call; an expired session that still
 * has a cookie is caught client-side (AppShell redirects when /api/v2/state says signed out).
 *
 * Prototype mode (and the static GitHub Pages export) passes everything through.
 */
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live") return NextResponse.next();
  if (req.cookies.get("fth_session")?.value) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard/:path*", "/start/:path*", "/book/:path*"] };
