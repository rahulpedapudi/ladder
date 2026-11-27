import { apiRequest, extractId } from "@/lib/api"
import type { Application, ApplicationInput } from "@/types"

type ListResponse = {
  success: boolean
  data: Application[]
  meta?: {
    total: number
    page: number
    pageSize: number
    pageCount: number
  }
}

type ItemResponse = {
  success: boolean
  data: Application
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export async function fetchApplications(): Promise<Application[]> {
  const response = await apiRequest<ListResponse>("/applications")
  return response.data ?? []
}

export async function fetchApplication(id: string): Promise<Application> {
  const response = await apiRequest<ItemResponse>(`/applications/${id}`)
  return response.data
}

export async function createApplication(
  input: ApplicationInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/applications", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.data)
}

export async function updateApplication(
  id: string,
  input: Partial<ApplicationInput>
): Promise<Application | undefined> {
  const response = await apiRequest<ItemResponse>(`/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return response.data
}

export async function deleteApplication(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/applications/${id}`, {
    method: "DELETE",
  })
}
