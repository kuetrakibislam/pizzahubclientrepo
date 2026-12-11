"use client"

import {
  ChevronDownIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react"

import { cn } from "cn"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { applyTheme, type Theme } from "@/lib/theme"

const themeOptions: {
  value: Theme
  label: string
  Icon: typeof SunIcon
}[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
]

export function ThemeMenu({ className }: { className?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Change color theme"
        className={cn(
          "flex h-9 items-center gap-1 rounded-full border border-border/80 bg-background/40 px-3 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        )}
      >
        <SunIcon className="size-4 text-amber-500" />
        <span aria-hidden="true" className="text-border">
          /
        </span>
        <MoonIcon className="size-4 text-foreground/70" />
        <ChevronDownIcon className="size-3.5" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          {themeOptions.map(({ value, label, Icon }) => (
            <DropdownMenuItem
              key={value}
              onClick={() => applyTheme(value)}
            >
              <Icon className="size-4" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
