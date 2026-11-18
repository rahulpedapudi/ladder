import { apiRequest, extractId } from "@/lib/api"
import type { Application, ApplicationInput } from "@/types"

type ListResponse = {
  success: boolean
  data: Application[]
}

type IdResponse = {
  success: boolean
  message?: string
  id?: unknown
}

export async function fetchApplications(): Promise<Application[]> {
  const response = await apiRequest<ListResponse>("/applications")
  return response.data ?? []
}

export async function createApplication(
  input: ApplicationInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/applications", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.id)
}

export async function updateApplication(
  id: string,
  input: Partial<ApplicationInput>
): Promise<void> {
  await apiRequest<{ success: boolean }>(`/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export async function fetchHealth(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/health")
}
