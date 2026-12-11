import type { ComponentProps } from "react"
import { cn } from "cn"

const pepperoni = [
  { cx: 165, cy: 150, r: 32 },
  { cx: 330, cy: 135, r: 27 },
  { cx: 255, cy: 300, r: 26 },
  { cx: 150, cy: 330, r: 31 },
  { cx: 320, cy: 400, r: 29 },
] as const

const olives = [
  { cx: 205, cy: 108, r: 20 },
  { cx: 110, cy: 245, r: 20 },
  { cx: 388, cy: 250, r: 19 },
  { cx: 300, cy: 440, r: 19 },
  { cx: 415, cy: 340, r: 15 },
] as const

const cheeseDots = [
  { cx: 298, cy: 212, r: 12 },
  { cx: 225, cy: 378, r: 10 },
] as const

export function HeroPizza({
  className,
  ...props
}: Omit<ComponentProps<"svg">, "children">) {
  return (
    <svg
      viewBox="0 0 520 520"
      aria-hidden="true"
      focusable="false"
      className={cn("block h-auto w-full", className)}
      {...props}
    >
      <defs>
        <radialGradient id="hero-pizza-cheese" cx="42%" cy="36%" r="70%">
          <stop offset="0%" stopColor="#F9D97D" />
          <stop offset="100%" stopColor="#EFC155" />
        </radialGradient>
      </defs>

      <circle cx="260" cy="266" r="248" fill="#8F5414" opacity="0.22" />
      <circle cx="260" cy="260" r="250" fill="#D59732" />
      <circle cx="260" cy="260" r="250" fill="none" stroke="#B67A1F" strokeWidth="6" />
      <circle cx="260" cy="260" r="238" fill="#E2A83D" />
      <circle cx="260" cy="260" r="221" fill="url(#hero-pizza-cheese)" />

      {olives.map(({ cx, cy, r }) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#2F7D33" />
      ))}
      {pepperoni.map(({ cx, cy, r }) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#A9261B" />
      ))}
      {cheeseDots.map(({ cx, cy, r }) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#FBEFC9" />
      ))}
    </svg>
  )
}

type WedgeVariant = "premium" | "veggie" | "meat" | "gourmet"

const wedgeStyles: Record<
  WedgeVariant,
  {
    crust: string
    cheese: string
    toppings: readonly { cx: number; cy: number; r: number; fill: string }[]
  }
> = {
  premium: {
    crust: "#D9852C",
    cheese: "#F5C451",
    toppings: [
      { cx: 42, cy: 48, r: 8, fill: "#C0392B" },
      { cx: 72, cy: 38, r: 6, fill: "#C0392B" },
      { cx: 60, cy: 78, r: 7, fill: "#C0392B" },
      { cx: 90, cy: 66, r: 5, fill: "#FBEFC9" },
    ],
  },
  veggie: {
    crust: "#3E8E42",
    cheese: "#6DBE62",
    toppings: [
      { cx: 40, cy: 42, r: 8, fill: "#1F5D2B" },
      { cx: 76, cy: 56, r: 7, fill: "#1F5D2B" },
      { cx: 55, cy: 80, r: 8, fill: "#1F5D2B" },
      { cx: 88, cy: 34, r: 5, fill: "#DFF0C0" },
      { cx: 30, cy: 70, r: 4, fill: "#DFF0C0" },
    ],
  },
  meat: {
    crust: "#B45F23",
    cheese: "#E9A23B",
    toppings: [
      { cx: 42, cy: 44, r: 8, fill: "#A61B12" },
      { cx: 72, cy: 62, r: 7, fill: "#A61B12" },
      { cx: 36, cy: 78, r: 6, fill: "#2F6B2F" },
      { cx: 90, cy: 42, r: 5, fill: "#FBEFC9" },
    ],
  },
  gourmet: {
    crust: "#9E7D28",
    cheese: "#D7E26E",
    toppings: [
      { cx: 38, cy: 46, r: 7, fill: "#B23225" },
      { cx: 74, cy: 52, r: 8, fill: "#B23225" },
      { cx: 52, cy: 80, r: 6, fill: "#2F6B2F" },
      { cx: 88, cy: 78, r: 5, fill: "#FBEFC9" },
    ],
  },
}

export function PizzaWedge({
  variant,
  className,
}: {
  variant: WedgeVariant
  className?: string
}) {
  const { crust, cheese, toppings } = wedgeStyles[variant]

  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <circle cx="60" cy="60" r="58" fill={crust} />
      <circle cx="60" cy="60" r="50" fill={cheese} />
      {toppings.map((topping) => (
        <circle
          key={`${topping.cx}-${topping.cy}`}
          cx={topping.cx}
          cy={topping.cy}
          r={topping.r}
          fill={topping.fill}
        />
      ))}
    </svg>
  )
}
