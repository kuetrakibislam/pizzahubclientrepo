import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"

/**
 * Public website shell. Only routes inside the `(site)` route group get the
 * marketing navbar and footer; dashboard and auth routes stay independent.
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
