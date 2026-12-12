"use client"

import { useState } from "react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"

import { discountPercent, type MenuItem } from "@/lib/menu"

import { MenuItemArt } from "./menu-item-art"

type MenuItemGalleryProps = {
  item: MenuItem
}

export function MenuItemGallery({ item }: MenuItemGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const images = item.images
  const hasImages = images.length > 0
  const hasMultipleImages = images.length > 1
  const safeIndex = Math.min(activeIndex, Math.max(images.length - 1, 0))
  const activeImage = images[safeIndex] ?? null
  const discount = discountPercent(item)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-peach shadow-sm ring-1 ring-foreground/10">
        <MenuItemArt
          name={item.name}
          category={item.category}
          imageUrl={activeImage}
          className="transition-transform duration-500"
        />

        {discount !== null ? (
          <Badge className="absolute top-4 right-4 rounded-full bg-neutral-900/90 px-3 py-1 text-xs font-bold text-white shadow-sm">
            −{discount}% today
          </Badge>
        ) : null}

        {hasMultipleImages ? (
          <span className="absolute right-4 bottom-4 rounded-full bg-neutral-900/75 px-2.5 py-1 text-[0.7rem] font-semibold text-white">
            {safeIndex + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {hasImages ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={index === safeIndex}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl ring-1 ring-foreground/10 outline-none transition focus-visible:ring-3 focus-visible:ring-ring/50",
                index === safeIndex
                  ? "ring-2 ring-brand"
                  : "opacity-80 hover:opacity-100"
              )}
            >
              <MenuItemArt
                name={`${item.name} thumbnail ${index + 1}`}
                category={item.category}
                imageUrl={image}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
