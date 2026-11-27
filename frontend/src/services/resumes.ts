import { API_BASE } from "@/lib/constants"
import { apiRequest, extractId } from "@/lib/api"
import type { Resume } from "@/types"

type ListResponse = {
  success: boolean
  data: Resume[]
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export function resumeFileUrl(id: string): string {
  return `${API_BASE}/resumes/${id}/file`
}

export async function fetchResumes(): Promise<Resume[]> {
  const response = await apiRequest<ListResponse>("/resumes")
  return response.data ?? []
}

export async function uploadResume(input: {
  file: File
  label?: string
  notes?: string
}): Promise<string | undefined> {
  const formData = new FormData()
  formData.set("file", input.file)
  if (input.label) formData.set("label", input.label)
  if (input.notes) formData.set("notes", input.notes)

  const response = await apiRequest<IdResponse>("/resumes", {
    method: "POST",
    body: formData,
  })
  return extractId(response.data)
}

export async function updateResume(
  id: string,
  input: { label?: string; notes?: string | null }
): Promise<Resume | undefined> {
  const response = await apiRequest<{ data: Resume }>(`/resumes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return response.data
}

export async function deleteResume(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/resumes/${id}`, { method: "DELETE" })
}
