import { NextResponse, type NextRequest } from "next/server"

/**
 * Route protection for private app areas.
 *
 * Menu browsing and item details stay public so guests can preview a dish;
 * placing the order is gated by the Order Now flow (the form redirects to
 * sign-in) and by the Express API, which only accepts a verified Better Auth
 * JWT. Dashboard routes — including the vendor edit page at
 * /dashboard/edit-menu-item/:id — are blocked here before any page code runs,
 * and the page plus API re-verify the session/JWT and item ownership. The
 * cookie check here is only a fast first gate, never the security boundary.
 */
const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
]

export function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) =>
    Boolean(request.cookies.get(name)?.value)
  )

  if (hasSession) {
    return NextResponse.next()
  }

  const { pathname, search } = request.nextUrl
  const signInUrl = request.nextUrl.clone()
  signInUrl.pathname = "/sign-in"
  signInUrl.search = ""
  signInUrl.searchParams.set("callbackUrl", `${pathname}${search}`)

  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/payment/:path*"],
}
