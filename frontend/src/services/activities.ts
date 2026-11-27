import { apiRequest, extractId } from "@/lib/api"
import type { Activity, ActivityType } from "@/types"

export type ActivityInput = {
  applicationId?: string | null
  companyId?: string | null
  type: ActivityType
  title: string
  description?: string | null
  occurredAt?: string
}

type ListResponse = {
  success: boolean
  data: Activity[]
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export async function fetchActivities(options?: {
  applicationId?: string
  companyId?: string
  limit?: number
}): Promise<Activity[]> {
  const params = new URLSearchParams()
  if (options?.applicationId) params.set("applicationId", options.applicationId)
  if (options?.companyId) params.set("companyId", options.companyId)
  if (options?.limit) params.set("limit", String(options.limit))
  const query = params.size ? `?${params.toString()}` : ""
  const response = await apiRequest<ListResponse>(`/activities${query}`)
  return response.data ?? []
}

export async function createActivity(
  input: ActivityInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/activities", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.data)
}

export async function deleteActivity(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/activities/${id}`, { method: "DELETE" })
}
