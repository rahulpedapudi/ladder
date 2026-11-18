import { useEffect } from "react"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import {
  useApplicationsQuery,
  useCompaniesQuery,
} from "@/hooks/use-workspace-data"

/**
 * Contacts and activity history are local-only for now because the API has
 * no endpoints for them. Seed them once the real applications and companies
 * arrive so the mock records point at real IDs.
 */
export function useWorkspaceSeed() {
  const applications = useApplicationsQuery().data
  const companies = useCompaniesQuery().data
  const seedContacts = useWorkspaceStore((state) => state.seedContacts)
  const seedActivities = useWorkspaceStore((state) => state.seedActivities)

  useEffect(() => {
    if (companies && companies.length > 0) {
      seedContacts(companies)
    }
  }, [companies, seedContacts])

  useEffect(() => {
    if (applications && applications.length > 0) {
      seedActivities(applications, companies ?? [])
    }
  }, [applications, companies, seedActivities])
}
