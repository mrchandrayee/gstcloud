const API_BASE_URL = (process.env.NEXT_PUBLIC_GST_API_URL || "https://gstapi.iapfsai.com").replace(/\/$/, "")

export class ApiError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
  }
}

export async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string> } = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  const payload = await response.json().catch(() => ({})) as {
    success?: boolean
    error?: string
    code?: string
  } & T
  if (!response.ok || payload.success === false) {
    throw new ApiError(payload.error || `Request failed (HTTP ${response.status})`, response.status, payload.code)
  }
  return payload
}

export type ApiMembership = {
  membership_id: string
  workspace_type: "business" | "accountant" | "developer" | "admin" | "partner"
  role: string
  organization_id: string
  organization_name: string
  legal_name: string
  state_code: string
  plan: "free" | "starter" | "growth" | "enterprise"
  created_at: string
}

export type ApiMeResponse = {
  success: true
  user: { id: string; email: string; full_name: string; mobile: string; created_at: string }
  memberships: ApiMembership[]
}
