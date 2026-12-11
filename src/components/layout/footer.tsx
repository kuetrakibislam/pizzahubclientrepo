import Link from "next/link"
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

import { PizzaMark } from "./pizza-mark"
import {
  FacebookIcon,
  LinkedInIcon,
  XIcon,
  YouTubeIcon,
} from "./social-icons"

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
]

const vendorLinks = [
  { label: "Become a Vendor", href: "/vendors" },
  { label: "Premium Plan", href: "/vendors/premium" },
  { label: "Vendor Dashboard", href: "/vendor/dashboard" },
  { label: "Support", href: "/support" },
]

const socialLinks = [
  { label: "PizzaHub on X", href: "https://x.com", Icon: XIcon },
  {
    label: "PizzaHub on Facebook",
    href: "https://facebook.com",
    Icon: FacebookIcon,
  },
  {
    label: "PizzaHub on YouTube",
    href: "https://youtube.com",
    Icon: YouTubeIcon,
  },
  {
    label: "PizzaHub on LinkedIn",
    href: "https://linkedin.com",
    Icon: LinkedInIcon,
  },
]

const contactDetails = [
  {
    icon: <MapPinIcon className="size-4 fill-brand text-brand" />,
    content: "House 12, Road 5, Dhanmondi, Dhaka",
  },
  {
    icon: <PhoneIcon className="size-4 text-footer-muted" />,
    content: (
      <a
        href="tel:+8801700000000"
        className="transition-colors hover:text-footer-foreground"
      >
        +880 1700 000000
      </a>
    ),
  },
  {
    icon: <MailIcon className="size-4 text-footer-muted" />,
    content: (
      <a
        href="mailto:support@pizzahub.com"
        className="transition-colors hover:text-footer-foreground"
      >
        support@pizzahub.com
      </a>
    ),
  },
  {
    icon: <ClockIcon className="size-4 text-sky-300" />,
    content: "Open daily 10 AM – 11 PM",
  },
]

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-footer text-footer-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 pt-14 pb-2 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[1.7fr_1.1fr_1fr_1.5fr] lg:gap-x-8">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="PizzaHub home"
              className="inline-flex items-center gap-2.5"
            >
              <PizzaMark className="size-9" />
              <span className="text-2xl font-extrabold tracking-tight">
                PizzaHub
              </span>
            </Link>

            <p className="mt-4 max-w-[22rem] text-base leading-relaxed text-footer-muted">
              Hot, fresh pizza from the best local shops — delivered on the day
              you choose.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <Button
                  key={label}
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  nativeButton={false}
                  render={
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="size-10 rounded-full bg-white/10 text-footer-foreground hover:bg-white/20 hover:text-footer-foreground"
                    />
                  }
                >
                  <Icon className="size-4" />
                </Button>
              ))}
            </div>
          </div>

          <nav aria-labelledby="footer-quick-links">
            <h3
              id="footer-quick-links"
              className="text-lg font-bold text-footer-foreground"
            >
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3">
              {quickLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="rounded-sm text-base text-footer-muted transition-colors hover:text-footer-foreground focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-vendor-links">
            <h3
              id="footer-vendor-links"
              className="text-lg font-bold text-footer-foreground"
            >
              For Vendors
            </h3>
            <ul className="mt-5 space-y-3">
              {vendorLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="rounded-sm text-base text-footer-muted transition-colors hover:text-footer-foreground focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-lg font-bold text-footer-foreground">
              Contact Us
            </h3>
            <ul className="mt-5 space-y-2.5">
              {contactDetails.map(({ icon, content }, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-footer-muted"
                >
                  <span className="mt-0.5 shrink-0">{icon}</span>
                  <span>{content}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="mt-10 bg-white/10" />

        <p className="py-5 text-center text-base text-footer-muted/80">
          © 2026 PizzaHub. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
