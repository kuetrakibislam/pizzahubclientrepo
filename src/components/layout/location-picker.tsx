"use client"

import { useState } from "react"
import { ChevronDownIcon, MapPinIcon } from "lucide-react"
import { cn } from "cn"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const deliveryCities = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
] as const

type LocationPickerProps = {
  className?: string
}

export function LocationPicker({ className }: LocationPickerProps) {
  const [city, setCity] = useState<string>(deliveryCities[0])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Deliver to ${city}. Change delivery city`}
        className={cn(
          "group flex h-10 max-w-full items-center gap-2 rounded-full bg-peach px-4 text-sm font-medium text-brand outline-none transition-colors hover:bg-peach/70 focus-visible:ring-3 focus-visible:ring-brand/30",
          className
        )}
      >
        <MapPinIcon className="size-4 shrink-0 fill-brand text-brand" />
        <span className="min-w-0 flex-1 truncate text-left">
          Deliver to: <span className="font-bold">{city}</span>
        </span>
        <ChevronDownIcon className="size-4 shrink-0 transition-transform group-data-[popup-open]:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Deliver to</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={city}
            onValueChange={(value) => setCity(String(value))}
          >
            {deliveryCities.map((option) => (
              <DropdownMenuRadioItem
                key={option}
                value={option}
                className="py-1.5"
              >
                {option}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
