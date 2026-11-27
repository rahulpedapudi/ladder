import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createContact,
  deleteContact,
  fetchContacts,
  updateContact,
  type ContactInput,
} from "@/services/contacts"
import { useCompaniesQuery, queryKeys } from "./use-workspace-data"
import type { Company, Contact } from "@/types"

export type ContactView = Contact & {
  company?: Company
}

export function useContactsQuery() {
  return useQuery({
    queryKey: queryKeys.contacts,
    queryFn: () => fetchContacts(),
    staleTime: 20_000,
    retry: 1,
  })
}

export function useContacts() {
  const contactsQuery = useContactsQuery()
  const companiesQuery = useCompaniesQuery()
  const companies = useMemo(
    () => companiesQuery.data ?? [],
    [companiesQuery.data]
  )

  const contactViews = useMemo<ContactView[]>(() => {
    const companyById = new Map(companies.map((company) => [company.id, company]))
    return (contactsQuery.data ?? [])
      .map((contact) => ({
        ...contact,
        company: companyById.get(contact.companyId),
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [contactsQuery.data, companies])

  return {
    contacts: contactViews,
    rawContacts: contactsQuery.data ?? [],
    companies,
    isLoading: contactsQuery.isLoading || companiesQuery.isLoading,
    isError: contactsQuery.isError || companiesQuery.isError,
    error: contactsQuery.error ?? companiesQuery.error,
    refetch: () => {
      void contactsQuery.refetch()
      void companiesQuery.refetch()
    },
  }
}

export function useContactMutations() {
  const queryClient = useQueryClient()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.contacts })
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  }

  const create = useMutation({
    mutationFn: (input: ContactInput) => createContact(input),
    onSuccess: invalidate,
  })

  const update = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: Partial<ContactInput>
    }) => updateContact(id, input),
    onSuccess: invalidate,
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteContact(id),
    onSuccess: invalidate,
  })

  return { create, update, remove }
}
