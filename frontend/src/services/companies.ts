import { apiRequest, extractId } from "@/lib/api"
import type { Company, CompanyInput } from "@/types"

type ListResponse = {
  success: boolean
  data: Company[]
}

type IdResponse = {
  success: boolean
  message?: string
  id?: unknown
}

export async function fetchCompanies(): Promise<Company[]> {
  const response = await apiRequest<ListResponse>("/companies")
  return response.data ?? []
}

export async function createCompany(
  input: CompanyInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/companies", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.id)
}

export async function updateCompany(
  id: string,
  input: Partial<CompanyInput>
): Promise<void> {
  await apiRequest<{ success: boolean }>(`/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}
