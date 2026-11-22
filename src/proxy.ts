import { NextResponse, type NextRequest } from "next/server"

import { SESSION_COOKIE, verifyToken } from "@/lib/auth/token"

/** Hosts that serve OZ Studio at their root (ozstudio.cc → /oz-studio). */
const STUDIO_HOSTS = new Set(["ozstudio.cc", "www.ozstudio.cc", "ozstudio.localhost"])
/** Paths that keep their meaning on every host. */
const SHARED = /^\/(admin|api|media|_next|oz-studio\/admin)(\/|$)/

/**
 * 1. Studio domain: rewrites pages to /oz-studio and tidies old /oz-studio URLs.
 * 2. Sends signed-out visitors from /admin/* to the login page. This is a convenience, not
 *    the security boundary: every admin page and server action verifies the session itself.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase()

  if (STUDIO_HOSTS.has(host) && !SHARED.test(pathname)) {
    if (host.startsWith("www.")) {
      const url = request.nextUrl.clone()
      url.host = host.slice(4)
      return NextResponse.redirect(url, 308)
    }
    if (pathname === "/oz-studio" || pathname.startsWith("/oz-studio/")) {
      const url = request.nextUrl.clone()
      url.pathname = pathname.slice("/oz-studio".length) || "/"
      return NextResponse.redirect(url, 308)
    }
    const url = request.nextUrl.clone()
    url.pathname = pathname === "/" ? "/oz-studio" : `/oz-studio${pathname}`
    return NextResponse.rewrite(url)
  }

  if (!pathname.startsWith("/admin")) return NextResponse.next()
  if (pathname === "/admin/login") return NextResponse.next()
  const ok = verifyToken(request.cookies.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET || "")
  if (ok) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = "/admin/login"
  url.search = ""
  return NextResponse.redirect(url)
}

export const config = {
  // Every page request, but never static files (anything with an extension) or build output.
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"],
}
