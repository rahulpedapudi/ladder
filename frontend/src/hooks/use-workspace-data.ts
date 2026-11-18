import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { differenceInCalendarDays, startOfDay } from "date-fns"
import { fetchApplications, updateApplication } from "@/services/applications"
import {
  fetchCompanies,
  createCompany,
  updateCompany,
} from "@/services/companies"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import type {
  Application,
  ApplicationInput,
  ApplicationView,
  Company,
  CompanyInput,
  Priority,
} from "@/types"
import {
  getFollowUpPriority,
  normalizeJobType,
  normalizeStatus,
  parseDateValue,
  statusLabel,
} from "@/lib/format"
import { createApplication } from "@/services/applications"

export const applicationKeys = {
  all: ["applications"] as const,
  detail: (id: string) => ["applications", id] as const,
}

export const companyKeys = {
  all: ["companies"] as const,
}

export function useApplicationsQuery() {
  return useQuery({
    queryKey: applicationKeys.all,
    queryFn: fetchApplications,
    staleTime: 20_000,
    retry: 1,
  })
}

export function useCompaniesQuery() {
  return useQuery({
    queryKey: companyKeys.all,
    queryFn: fetchCompanies,
    staleTime: 30_000,
    retry: 1,
  })
}

export function getApplicationPriority(application: Application): Priority {
  if (normalizeStatus(application.status) === "rejected") return "low"
  const followUp = parseDateValue(application.followUpAt)
  if (!followUp) return "low"
  const days = differenceInCalendarDays(followUp, startOfDay(new Date()))
  if (days < 0) return "high"
  return getFollowUpPriority(followUp)
}

export function useWorkspaceData() {
  const applicationsQuery = useApplicationsQuery()
  const companiesQuery = useCompaniesQuery()
  const metadata = useWorkspaceStore((state) => state.applicationMeta)
  const hiddenIds = useWorkspaceStore((state) => state.hiddenApplicationIds)

  const companies = useMemo(
    () => companiesQuery.data ?? [],
    [companiesQuery.data]
  )
  const companyById = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies]
  )

  const applications = useMemo<ApplicationView[]>(() => {
    const hidden = new Set(hiddenIds)
    return (applicationsQuery.data ?? [])
      .filter((application) => !hidden.has(application.id))
      .map((application) => ({
        ...application,
        status: normalizeStatus(application.status),
        jobType: normalizeJobType(application.jobType),
        company: companyById.get(application.companyId) ?? null,
        workMode: metadata[application.id]?.workMode,
        priority: getApplicationPriority(application),
      }))
      .sort(
        (a, b) =>
          (parseDateValue(b.appliedAt)?.getTime() ?? 0) -
          (parseDateValue(a.appliedAt)?.getTime() ?? 0)
      )
  }, [applicationsQuery.data, companyById, hiddenIds, metadata])

  return {
    applications,
    companies,
    isLoading: applicationsQuery.isLoading || companiesQuery.isLoading,
    isError: applicationsQuery.isError || companiesQuery.isError,
    error: applicationsQuery.error ?? companiesQuery.error,
    refetch: () => {
      void applicationsQuery.refetch()
      void companiesQuery.refetch()
    },
    rawApplications: applicationsQuery.data ?? [],
  }
}

export function useApplication(id?: string) {
  const workspace = useWorkspaceData()
  const application = useMemo(
    () => workspace.applications.find((item) => item.id === id),
    [workspace.applications, id]
  )
  return { ...workspace, application }
}

type UpdateVariables = {
  id: string
  input: Partial<ApplicationInput>
  activity?: {
    type:
      | "status_change"
      | "follow_up"
      | "note"
      | "email_sent"
      | "email_received"
      | "call"
      | "interview"
    title: string
    description?: string
  }
}

export function useApplicationMutations() {
  const queryClient = useQueryClient()
  const addActivity = useWorkspaceStore((state) => state.addActivity)
  const completeFollowUpLocal = useWorkspaceStore(
    (state) => state.completeFollowUp
  )
  const hideApplication = useWorkspaceStore((state) => state.hideApplication)

  const create = useMutation({
    mutationFn: (input: ApplicationInput) => createApplication(input),
    onSuccess: (id, input) => {
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      addActivity({
        applicationId: id,
        companyId: input.companyId,
        type: normalizeStatus(input.status) === "saved" ? "note" : "applied",
        title:
          normalizeStatus(input.status) === "saved"
            ? `Saved ${input.role}`
            : `Applied to ${input.role}`,
        description:
          normalizeStatus(input.status) === "saved"
            ? "Added to the pipeline as a saved role."
            : "Application submitted.",
      })
    },
  })

  const update = useMutation({
    mutationFn: ({ id, input }: UpdateVariables) =>
      updateApplication(id, input),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      if (variables.activity) {
        addActivity({
          applicationId: variables.id,
          type: variables.activity.type,
          title: variables.activity.title,
          description: variables.activity.description,
        })
      }
    },
  })

  const remove = useMutation({
    mutationFn: async (application: ApplicationView) => {
      hideApplication(application.id)
      return application
    },
    onSuccess: (application) => {
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      toast.success("Application removed", {
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        } is hidden locally. The API has no delete endpoint yet.`,
      })
    },
  })

  const completeFollowUp = useMutation({
    mutationFn: async (application: ApplicationView) => {
      await updateApplication(application.id, { followUpAt: "none" })
      return application
    },
    onSuccess: (application) => {
      completeFollowUpLocal({
        applicationId: application.id,
        companyName: application.company?.name ?? "the company",
        role: application.role,
        dueAt: application.followUpAt,
      })
      addActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "follow_up",
        title: `Followed up with ${application.company?.name ?? "the company"}`,
        description: `Marked complete for ${application.role}.`,
      })
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      toast.success("Follow-up complete", {
        description: `Logged for ${application.role}.`,
      })
    },
    onError: (error: Error) => {
      toast.error("Couldn't complete follow-up", {
        description: error.message,
      })
    },
  })

  const changeStatus = useMutation({
    mutationFn: async ({
      application,
      status,
    }: {
      application: ApplicationView
      status: string
    }) => {
      await updateApplication(application.id, { status })
      return { application, status }
    },
    onSuccess: ({ application, status }) => {
      addActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "status_change",
        title: `Moved to ${statusLabel(status)}`,
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        }.`,
      })
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      toast.success(`Moved to ${statusLabel(status)}`, {
        description: `${application.role} at ${
          application.company?.name ?? "Company"
        }`,
      })
    },
    onError: (error: Error) => {
      toast.error("Couldn't update status", { description: error.message })
    },
  })

  const bulkChangeStatus = useMutation({
    mutationFn: async ({
      applications,
      status,
    }: {
      applications: ApplicationView[]
      status: string
    }) => {
      await Promise.all(
        applications.map((application) =>
          updateApplication(application.id, { status })
        )
      )
      return { applications, status }
    },
    onSuccess: ({ applications, status }) => {
      applications.forEach((application) => {
        addActivity({
          applicationId: application.id,
          companyId: application.companyId,
          type: "status_change",
          title: `Moved to ${statusLabel(status)}`,
          description: `${application.role} at ${
            application.company?.name ?? "the company"
          }.`,
        })
      })
      void queryClient.invalidateQueries({ queryKey: applicationKeys.all })
      toast.success(
        `${applications.length} application${
          applications.length === 1 ? "" : "s"
        } moved to ${statusLabel(status)}`
      )
    },
    onError: (error: Error) => {
      toast.error("Couldn't update the selection", {
        description: error.message,
      })
    },
  })

  return {
    create,
    update,
    remove,
    completeFollowUp,
    changeStatus,
    bulkChangeStatus,
  }
}

export function useCompanyMutations() {
  const queryClient = useQueryClient()

  const create = useMutation({
    mutationFn: (input: CompanyInput) => createCompany(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.all })
    },
  })

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CompanyInput> }) =>
      updateCompany(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.all })
    },
  })

  return { create, update }
}

export function useCompanyMap(): Map<string, Company> {
  const companies = useCompaniesQuery().data
  return useMemo(
    () => new Map((companies ?? []).map((company) => [company.id, company])),
    [companies]
  )
}
