import { apiRequest, extractId } from "@/lib/api"
import type { Contact } from "@/types"

export type ContactInput = {
  companyId: string
  name: string
  designation?: string
  email?: string
  linkedinUrl?: string
  notes?: string
}

type ListResponse = {
  success: boolean
  data: Contact[]
}

type ItemResponse = {
  success: boolean
  data: Contact
}

type IdResponse = {
  success: boolean
  data?: { id?: unknown }
}

export async function fetchContacts(companyId?: string): Promise<Contact[]> {
  const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : ""
  const response = await apiRequest<ListResponse>(`/contacts${query}`)
  return response.data ?? []
}

export async function createContact(
  input: ContactInput
): Promise<string | undefined> {
  const response = await apiRequest<IdResponse>("/contacts", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return extractId(response.data)
}

export async function updateContact(
  id: string,
  input: Partial<ContactInput>
): Promise<Contact | undefined> {
  const response = await apiRequest<ItemResponse>(`/contacts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return response.data
}

export async function deleteContact(id: string): Promise<void> {
  await apiRequest<IdResponse>(`/contacts/${id}`, { method: "DELETE" })
}
