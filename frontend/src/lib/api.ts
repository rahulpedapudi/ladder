import { API_BASE } from "./constants"

export class ApiError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

type ErrorPayload = {
  error?: string
  message?: string
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const url = `${API_BASE}${path}`
  // FormData needs the browser-generated multipart boundary, so the explicit
  // JSON content-type is only added for other bodies.
  const isFormData = init?.body instanceof FormData
  let response: Response

  try {
    response = await fetch(url, {
      ...init,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...init?.headers,
      },
    })
  } catch {
    throw new ApiError(
      "Can't reach the API. Check that the backend is running on port 3000."
    )
  }

  const text = await response.text()
  let payload: unknown = null

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const errorPayload = payload as ErrorPayload | null
    throw new ApiError(
      errorPayload?.error ??
        errorPayload?.message ??
        `Request failed with status ${response.status}`,
      response.status
    )
  }

  return payload as T
}

export function extractId(value: unknown): string | undefined {
  if (typeof value === "string") return value
  if (Array.isArray(value)) {
    const first = value[0]
    if (typeof first === "string") return first
    if (first && typeof first === "object" && "id" in first) {
      return String((first as { id: unknown }).id)
    }
  }
  if (value && typeof value === "object" && "id" in value) {
    return String((value as { id: unknown }).id)
  }
  return undefined
}
