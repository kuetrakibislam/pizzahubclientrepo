import { authClient } from "@/lib/auth-client"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"

export class ApiError extends Error {
  status: number
  code: string | null

  constructor(message: string, status: number, code: string | null = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
  }
}

/**
 * Asks Better Auth for a short-lived JWT. The Express API verifies this token
 * against the JWKS endpoint, so no role or user id is ever trusted from here.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token()

    if (error || !data?.token) return null

    return data.token
  } catch {
    return null
  }
}

type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: HeadersInit
}

/**
 * Uploads an image file to the Express server, which relays it to ImgBB using
 * a server-only API key. The file is validated by the server (MIME type and a
 * 5 MB limit) and the returned URL is what gets stored on the user document.
 */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append("image", file)

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}/api/upload/image`, {
      method: "POST",
      body: form,
    })
  } catch {
    throw new ApiError(
      "We couldn't reach the image service. Please try again.",
      503,
      "NETWORK_ERROR"
    )
  }

  const raw = await response.text()
  let payload: unknown = null

  if (raw) {
    try {
      payload = JSON.parse(raw)
    } catch {
      payload = null
    }
  }

  const data =
    payload && typeof payload === "object"
      ? (payload as { message?: unknown; code?: unknown; url?: unknown })
      : null

  if (!response.ok || typeof data?.url !== "string") {
    throw new ApiError(
      typeof data?.message === "string"
        ? data.message
        : "The image could not be uploaded. Please try another file.",
      response.status,
      typeof data?.code === "string" ? data.code : null
    )
  }

  return data.url
}

/**
 * Small fetch wrapper for protected Express endpoints. It attaches the Better
 * Auth JWT as a Bearer token and turns non-2xx responses into ApiError.
 */
export async function apiFetch<T>(
  path: string,
  { headers, ...init }: ApiFetchOptions = {}
): Promise<T> {
  const token = await getAuthToken()

  if (!token) {
    throw new ApiError("Please sign in to continue.", 401, "UNAUTHENTICATED")
  }

  const requestHeaders = new Headers(headers)
  requestHeaders.set("Authorization", `Bearer ${token}`)

  if (init.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json")
  }

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: requestHeaders,
      cache: "no-store",
    })
  } catch {
    throw new ApiError(
      "We couldn't reach the ordering service. Please try again.",
      503,
      "NETWORK_ERROR"
    )
  }

  const raw = await response.text()
  let payload: unknown = null

  if (raw) {
    try {
      payload = JSON.parse(raw)
    } catch {
      payload = null
    }
  }

  const errorPayload =
    payload && typeof payload === "object"
      ? (payload as { message?: unknown; code?: unknown })
      : null

  if (!response.ok) {
    throw new ApiError(
      typeof errorPayload?.message === "string"
        ? errorPayload.message
        : "Something went wrong. Please try again.",
      response.status,
      typeof errorPayload?.code === "string" ? errorPayload.code : null
    )
  }

  return payload as T
}
