import type { ComponentProps } from "react"
import { cn } from "cn"

/**
 * Small pizza-slice mark used next to the PizzaHub wordmark.
 */
export function PizzaMark({
  className,
  ...props
}: Omit<ComponentProps<"svg">, "children">) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8 shrink-0 -rotate-6", className)}
      {...props}
    >
      <path d="M9 25 A23 23 0 0 1 55 25 L32 59 Z" fill="#F8C64A" />
      <path
        d="M9 25 A23 23 0 0 1 55 25"
        fill="none"
        stroke="#D97706"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="25" cy="33" r="4.5" fill="#C2410C" />
      <circle cx="40" cy="32" r="4" fill="#C2410C" />
      <circle cx="32" cy="44" r="4.5" fill="#C2410C" />
      <path
        d="M20 41l4-2M42 41l3-2"
        stroke="#3F7D3F"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
