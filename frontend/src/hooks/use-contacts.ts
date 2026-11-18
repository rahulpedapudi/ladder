import { useMemo } from "react"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import { useCompaniesQuery } from "./use-workspace-data"
import type { Company, Contact } from "@/types"

export type ContactView = Contact & {
  company?: Company
}

export function useContacts() {
  const contacts = useWorkspaceStore((state) => state.contacts)
  const companiesQuery = useCompaniesQuery()
  const companies = useMemo(
    () => companiesQuery.data ?? [],
    [companiesQuery.data]
  )

  const contactViews = useMemo<ContactView[]>(() => {
    const companyById = new Map(companies.map((company) => [company.id, company]))
    return contacts
      .map((contact) => ({
        ...contact,
        company: companyById.get(contact.companyId),
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [contacts, companies])

  return { contacts: contactViews, rawContacts: contacts, companies }
}
