import { apiRequest, extractId } from "@/lib/api"
import type { Company, CompanyInput } from "@/types"

type ListResponse = {
  success: boolean
  data: Company[]
}

type ItemResponse = {
  success: boolean
  data: Company
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export async function fetchCompanies(): Promise<Company[]> {
  const response = await apiRequest<ListResponse>("/companies")
  return response.data ?? []
}

export async function fetchCompany(id: string): Promise<Company> {
  const response = await apiRequest<ItemResponse>(`/companies/${id}`)
  return response.data
}

export async function createCompany(
  input: CompanyInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/companies", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.data)
}

export async function updateCompany(
  id: string,
  input: Partial<CompanyInput>
): Promise<Company | undefined> {
  const response = await apiRequest<ItemResponse>(`/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return response.data
}

export async function deleteCompany(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/companies/${id}`, {
    method: "DELETE",
  })
}
