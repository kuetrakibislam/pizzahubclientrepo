"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
] as const

type NavLinksProps = {
  className?: string
  linkClassName?: string
  onNavigate?: () => void
}

export function NavLinks({
  className,
  linkClassName,
  onNavigate,
}: NavLinksProps) {
  const pathname = usePathname()

  return (
    <nav aria-label="Main" className={className}>
      {navigation.map((item) => {
        const isActive = pathname === item.href

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full text-[0.95rem] font-semibold whitespace-nowrap transition-colors",
              isActive
                ? "text-foreground"
                : "text-foreground/75 hover:text-brand",
              linkClassName
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
