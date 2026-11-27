import { apiRequest, extractId } from "@/lib/api"
import type { FollowUpRecord } from "@/types"

type ListResponse = {
  success: boolean
  data: FollowUpRecord[]
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export async function fetchFollowUps(options?: {
  status?: "pending" | "completed" | "all"
  applicationId?: string
  companyId?: string
}): Promise<FollowUpRecord[]> {
  const params = new URLSearchParams()
  if (options?.status) params.set("status", options.status)
  if (options?.applicationId) {
    params.set("applicationId", options.applicationId)
  }
  if (options?.companyId) params.set("companyId", options.companyId)
  const query = params.size ? `?${params.toString()}` : ""
  const response = await apiRequest<ListResponse>(`/follow-ups${query}`)
  return response.data ?? []
}

export async function scheduleFollowUp(input: {
  applicationId: string
  dueAt: string
  notes?: string
}): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/follow-ups", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.data)
}

export async function updateFollowUp(
  id: string,
  input: { dueAt?: string; completedAt?: string | null; notes?: string | null }
): Promise<FollowUpRecord | undefined> {
  const response = await apiRequest<{ data: FollowUpRecord }>(
    `/follow-ups/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  )
  return response.data
}

export async function completeFollowUp(id: string): Promise<void> {
  await updateFollowUp(id, { completedAt: new Date().toISOString() })
}

export async function deleteFollowUp(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/follow-ups/${id}`, { method: "DELETE" })
}
