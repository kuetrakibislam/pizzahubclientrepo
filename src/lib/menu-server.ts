import type { MenuItem } from "@/lib/menu"
import { normalizeMenuItem, type RawMenuItem } from "@/lib/menu-normalize"

export type MenuFetchResult = {
  items: MenuItem[]
  error: string | null
}

function serverBaseUrl() {
  return process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"
}

export async function fetchMenuItems(): Promise<MenuFetchResult> {
  const baseUrl = serverBaseUrl()

  try {
    const response = await fetch(`${baseUrl}/menuitems`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return {
        items: [],
        error: `The menu service responded with status ${response.status}.`,
      }
    }

    const data: unknown = await response.json()

    if (!Array.isArray(data)) {
      return {
        items: [],
        error: "The menu service returned an unexpected response.",
      }
    }

    return {
      items: data
        .filter(
          (item): item is RawMenuItem =>
            Boolean(item) && typeof item === "object"
        )
        .map(normalizeMenuItem),
      error: null,
    }
  } catch {
    return {
      items: [],
      error:
        "We couldn't reach the menu service. Please check the connection and try again.",
    }
  }
}

export async function fetchFeaturedMenuItems(): Promise<MenuFetchResult> {
  const baseUrl = serverBaseUrl()

  try {
    const response = await fetch(`${baseUrl}/menuitems/featured`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return {
        items: [],
        error: `The menu service responded with status ${response.status}.`,
      }
    }

    const data: unknown = await response.json()

    if (!Array.isArray(data)) {
      return {
        items: [],
        error: "The menu service returned an unexpected response.",
      }
    }

    return {
      items: data
        .filter(
          (item): item is RawMenuItem =>
            Boolean(item) && typeof item === "object"
        )
        .map(normalizeMenuItem)
        .slice(0, 4),
      error: null,
    }
  } catch {
    return {
      items: [],
      error:
        "We couldn't reach the menu service. Please check the connection and try again.",
    }
  }
}

export type MenuCategoryCount = {
  category: string
  count: number
}

export async function fetchMenuCategories(): Promise<{
  categories: MenuCategoryCount[]
  error: string | null
}> {
  const baseUrl = serverBaseUrl()

  try {
    const response = await fetch(`${baseUrl}/menuitems/categories`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return {
        categories: [],
        error: `The menu service responded with status ${response.status}.`,
      }
    }

    const data: unknown = await response.json()

    if (!Array.isArray(data)) {
      return {
        categories: [],
        error: "The menu service returned an unexpected response.",
      }
    }

    return {
      categories: data
        .filter(
          (entry): entry is { category: string; count: number } =>
            Boolean(entry) &&
            typeof entry === "object" &&
            typeof (entry as { category?: unknown }).category === "string" &&
            typeof (entry as { count?: unknown }).count === "number"
        )
        .map((entry) => ({
          category: entry.category.trim(),
          count: entry.count,
        }))
        .filter((entry) => entry.category),
      error: null,
    }
  } catch {
    return {
      categories: [],
      error:
        "We couldn't reach the menu service. Please check the connection and try again.",
    }
  }
}

export type MenuItemFetchResult = {
  item: MenuItem | null
  error: string | null
  notFound: boolean
}

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

export async function fetchMenuItem(
  id: string
): Promise<MenuItemFetchResult> {
  if (!OBJECT_ID_PATTERN.test(id)) {
    return { item: null, error: null, notFound: true }
  }

  try {
    const response = await fetch(`${serverBaseUrl()}/menuitems/${id}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (response.status === 404) {
      return { item: null, error: null, notFound: true }
    }

    if (!response.ok) {
      return {
        item: null,
        error: `The menu service responded with status ${response.status}.`,
        notFound: false,
      }
    }

    const data: unknown = await response.json()

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { item: null, error: null, notFound: true }
    }

    return {
      item: normalizeMenuItem(data as RawMenuItem, 0),
      error: null,
      notFound: false,
    }
  } catch {
    return {
      item: null,
      error:
        "We couldn't load this dish right now. Please check your connection and try again.",
      notFound: false,
    }
  }
}
