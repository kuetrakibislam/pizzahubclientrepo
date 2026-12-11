import { authClient } from "@/lib/auth-client"

/**
 * Signs the user out, then loads the next page from the server.
 *
 * Cache Components keeps navigated-away pages mounted with React Activity, and
 * the client router also caches the responses it receives. A router-based
 * sign-out therefore leaves a stale sign-in form (still pending and disabled)
 * or a cached redirect for protected routes, which breaks the next sign-in
 * until the browser is reloaded. The Next.js guide on preserving UI state
 * recommends a full document load for logout flows, so that is done here.
 */
export async function signOutAndReload(pathname: string) {
  await authClient.signOut()

  if (pathname.startsWith("/dashboard")) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload, see above
    window.location.assign("/sign-in")
    return
  }

  window.location.reload()
}
