"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowRightIcon, SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const quickSearches = ["Pizza", "Burgers", "Pasta", "Drinks"] as const

export function SearchPopover() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = query.trim()
    setOpen(false)
    router.push(trimmed ? `/menu?q=${encodeURIComponent(trimmed)}` : "/menu")
  }

  function handleQuickSearch(term: string) {
    setOpen(false)
    setQuery(term)
    router.push(`/menu?q=${encodeURIComponent(term.toLowerCase())}`)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="Search the menu"
        className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <SearchIcon className="size-[18px]" />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(92vw,22rem)] gap-3 p-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pizzas, sides, drinks…"
            aria-label="Search the menu"
            className="h-9 bg-background"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Search"
            className="size-9 shrink-0 bg-brand text-brand-foreground hover:bg-brand/90"
          >
            <ArrowRightIcon />
          </Button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {quickSearches.map((term) => (
            <Button
              key={term}
              type="button"
              variant="secondary"
              size="xs"
              className="rounded-full"
              onClick={() => handleQuickSearch(term)}
            >
              {term}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
