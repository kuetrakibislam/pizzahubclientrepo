import { CakeSlice, Coffee, Croissant, Soup } from "lucide-react"
import { cn } from "cn"

type ArtTheme = {
  wrapper: string
  crust: string
  sauce: string
  cheese: string
  toppings: readonly { cx: number; cy: number; r: number; fill: string }[]
  herbs: readonly { cx: number; cy: number; rotate: number; fill: string }[]
}

const classicTheme: ArtTheme = {
  wrapper: "bg-[linear-gradient(140deg,#fdf1da_0%,#f8d9a5_55%,#f2c384_100%)]",
  crust: "#b9762b",
  sauce: "#dc8a35",
  cheese: "#f5d488",
  toppings: [
    { cx: 158, cy: 122, r: 15, fill: "#b52a1c" },
    { cx: 246, cy: 118, r: 13, fill: "#b52a1c" },
    { cx: 206, cy: 176, r: 16, fill: "#b52a1c" },
    { cx: 148, cy: 200, r: 12, fill: "#b52a1c" },
    { cx: 262, cy: 196, r: 14, fill: "#b52a1c" },
  ],
  herbs: [
    { cx: 190, cy: 108, rotate: -28, fill: "#4b7a33" },
    { cx: 268, cy: 158, rotate: 34, fill: "#4b7a33" },
    { cx: 126, cy: 158, rotate: 12, fill: "#4b7a33" },
  ],
}

const veggieTheme: ArtTheme = {
  wrapper: "bg-[linear-gradient(140deg,#f5f6df_0%,#e6ecc0_52%,#d7e3a8_100%)]",
  crust: "#b27c36",
  sauce: "#d99348",
  cheese: "#f3e2a0",
  toppings: [
    { cx: 154, cy: 126, r: 14, fill: "#4e8c3c" },
    { cx: 250, cy: 128, r: 12, fill: "#c84b36" },
    { cx: 202, cy: 170, r: 15, fill: "#4e8c3c" },
    { cx: 156, cy: 206, r: 11, fill: "#c84b36" },
    { cx: 258, cy: 202, r: 13, fill: "#4e8c3c" },
  ],
  herbs: [
    { cx: 188, cy: 110, rotate: -36, fill: "#38692c" },
    { cx: 272, cy: 164, rotate: 22, fill: "#38692c" },
    { cx: 128, cy: 174, rotate: 48, fill: "#38692c" },
  ],
}

const meatTheme: ArtTheme = {
  wrapper: "bg-[linear-gradient(140deg,#fbe7d3_0%,#f3c9a0_55%,#eab27c_100%)]",
  crust: "#a86127",
  sauce: "#c97734",
  cheese: "#eec376",
  toppings: [
    { cx: 156, cy: 120, r: 16, fill: "#8d2b1b" },
    { cx: 248, cy: 124, r: 14, fill: "#6f381b" },
    { cx: 206, cy: 174, r: 17, fill: "#8d2b1b" },
    { cx: 148, cy: 200, r: 13, fill: "#6f381b" },
    { cx: 260, cy: 196, r: 15, fill: "#8d2b1b" },
  ],
  herbs: [
    { cx: 186, cy: 106, rotate: -20, fill: "#3d6a2f" },
    { cx: 272, cy: 154, rotate: 40, fill: "#3d6a2f" },
    { cx: 124, cy: 160, rotate: 10, fill: "#3d6a2f" },
  ],
}

const gourmetTheme: ArtTheme = {
  wrapper: "bg-[linear-gradient(140deg,#f7ecd8_0%,#e9d5b2_55%,#ddc398_100%)]",
  crust: "#9f7332",
  sauce: "#c98a45",
  cheese: "#f0dfae",
  toppings: [
    { cx: 158, cy: 122, r: 15, fill: "#cdbfa5" },
    { cx: 248, cy: 122, r: 13, fill: "#5d4730" },
    { cx: 204, cy: 176, r: 16, fill: "#cdbfa5" },
    { cx: 148, cy: 202, r: 12, fill: "#5d4730" },
    { cx: 258, cy: 198, r: 14, fill: "#cdbfa5" },
  ],
  herbs: [
    { cx: 186, cy: 108, rotate: -30, fill: "#3f6c34" },
    { cx: 274, cy: 160, rotate: 26, fill: "#3f6c34" },
    { cx: 124, cy: 160, rotate: 44, fill: "#3f6c34" },
  ],
}

function themeForCategory(category: string) {
  const value = category.toLowerCase()
  if (value.includes("veg")) return veggieTheme
  if (value.includes("meat")) return meatTheme
  if (value.includes("gourmet") || value.includes("specialty")) return gourmetTheme
  return classicTheme
}

function isPizza(category: string) {
  const value = category.toLowerCase()
  return (
    value.includes("pizza") ||
    value.includes("classic") ||
    value.includes("veg") ||
    value.includes("meat") ||
    value.includes("gourmet") ||
    value.includes("specialty") ||
    value === "menu"
  )
}

type ArtKind = "dessert" | "side" | "drink" | "other"

function artKindFor(category: string): ArtKind {
  const value = category.toLowerCase()
  if (value.includes("dessert") || value.includes("beverage")) return "dessert"
  if (value.includes("side") || value.includes("appetizer")) return "side"
  if (value.includes("drink")) return "drink"
  return "other"
}

function NonPizzaIcon({
  kind,
  className,
}: {
  kind: ArtKind
  className?: string
}) {
  if (kind === "dessert") {
    return <CakeSlice className={className} strokeWidth={1.35} />
  }
  if (kind === "side") {
    return <Croissant className={className} strokeWidth={1.35} />
  }
  if (kind === "drink") {
    return <Coffee className={className} strokeWidth={1.35} />
  }
  return <Soup className={className} strokeWidth={1.35} />
}

function PizzaArt({ theme }: { theme: ArtTheme }) {
  return (
    <svg
      viewBox="0 0 400 300"
      aria-hidden="true"
      className="absolute inset-0 size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <ellipse cx="200" cy="172" rx="156" ry="126" fill="#7c4a1c" opacity="0.12" />
      <circle cx="200" cy="152" r="116" fill={theme.crust} />
      <circle cx="200" cy="152" r="111" fill={theme.sauce} />
      <circle cx="200" cy="152" r="103" fill={theme.cheese} />
      <circle cx="172" cy="128" r="5" fill="#fdf3d4" opacity="0.8" />
      <circle cx="236" cy="146" r="4" fill="#fdf3d4" opacity="0.8" />
      <circle cx="204" cy="216" r="5" fill="#fdf3d4" opacity="0.65" />
      <circle cx="120" cy="152" r="4" fill="#fdf3d4" opacity="0.6" />
      <circle cx="280" cy="150" r="4" fill="#fdf3d4" opacity="0.6" />
      {theme.toppings.map((topping) => (
        <g key={`${topping.cx}-${topping.cy}`}>
          <circle
            cx={topping.cx}
            cy={topping.cy}
            r={topping.r}
            fill={topping.fill}
          />
          <circle
            cx={topping.cx - 3}
            cy={topping.cy - 3}
            r={Math.max(2, topping.r / 4)}
            fill="#fdf3d4"
            opacity="0.4"
          />
        </g>
      ))}
      {theme.herbs.map((herb) => (
        <ellipse
          key={`${herb.cx}-${herb.cy}`}
          cx={herb.cx}
          cy={herb.cy}
          rx="10"
          ry="4.5"
          fill={herb.fill}
          transform={`rotate(${herb.rotate} ${herb.cx} ${herb.cy})`}
        />
      ))}
    </svg>
  )
}

type MenuItemArtProps = {
  name: string
  category: string
  imageUrl?: string | null
  className?: string
}

export function MenuItemArt({
  name,
  category,
  imageUrl,
  className,
}: MenuItemArtProps) {
  if (imageUrl) {
    return (
      <div
        role="img"
        aria-label={name}
        className={cn("size-full bg-cover bg-center", className)}
        style={{ backgroundImage: `url(${JSON.stringify(imageUrl)})` }}
      />
    )
  }

  const theme = themeForCategory(category)
  const kind = artKindFor(category)

  return (
    <div
      role="img"
      aria-label={`${name} illustration`}
      className={cn(
        "relative flex size-full items-center justify-center overflow-hidden",
        isPizza(category) ? theme.wrapper : "bg-[linear-gradient(140deg,#fdf2dd_0%,#f8dfb5_60%,#f2c995_100%)]",
        className
      )}
    >
      {isPizza(category) ? (
        <PizzaArt theme={theme} />
      ) : (
        <>
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-8 size-36 rounded-full bg-white/35"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-12 -left-10 size-44 rounded-full bg-white/25"
          />
          <span className="relative flex size-28 items-center justify-center rounded-full bg-white/65 shadow-[inset_0_2px_10px_rgba(120,72,28,0.12)] ring-1 ring-white/80 sm:size-32">
            <NonPizzaIcon
              kind={kind}
              className="size-14 text-[#9a5c27] sm:size-16"
            />
          </span>
        </>
      )}
    </div>
  )
}
