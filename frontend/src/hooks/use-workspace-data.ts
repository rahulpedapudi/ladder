import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { differenceInCalendarDays, startOfDay } from "date-fns"
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from "@/services/applications"
import {
  createCompany,
  deleteCompany,
  fetchCompanies,
  updateCompany,
} from "@/services/companies"
import { createActivity } from "@/services/activities"
import { completeFollowUp as completeFollowUpRecord } from "@/services/followups"
import type {
  ActivityType,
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
  normalizeWorkMode,
  parseDateValue,
  statusLabel,
} from "@/lib/format"

export const queryKeys = {
  applications: ["applications"] as const,
  application: (id: string) => ["applications", id] as const,
  companies: ["companies"] as const,
  contacts: ["contacts"] as const,
  activities: ["activities"] as const,
  activityList: (applicationId?: string, limit?: number) =>
    ["activities", applicationId ?? "all", limit ?? "all"] as const,
  resumes: ["resumes"] as const,
  followUps: ["follow-ups"] as const,
  dashboard: ["dashboard"] as const,
}

export const applicationKeys = {
  all: queryKeys.applications,
  detail: queryKeys.application,
}

export const companyKeys = {
  all: queryKeys.companies,
}

export function useApplicationsQuery() {
  return useQuery({
    queryKey: queryKeys.applications,
    queryFn: fetchApplications,
    staleTime: 20_000,
    retry: 1,
  })
}

export function useCompaniesQuery() {
  return useQuery({
    queryKey: queryKeys.companies,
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

  const companies = useMemo(
    () => companiesQuery.data ?? [],
    [companiesQuery.data]
  )
  const companyById = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies]
  )

  const applications = useMemo<ApplicationView[]>(() => {
    return (applicationsQuery.data ?? [])
      .map((application) => ({
        ...application,
        status: normalizeStatus(application.status),
        jobType: normalizeJobType(application.jobType),
        workMode: normalizeWorkMode(application.workMode) ?? null,
        company: companyById.get(application.companyId) ?? null,
        priority: getApplicationPriority(application),
      }))
      .sort(
        (a, b) =>
          (parseDateValue(b.appliedAt)?.getTime() ?? 0) -
          (parseDateValue(a.appliedAt)?.getTime() ?? 0)
      )
  }, [applicationsQuery.data, companyById])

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

function invalidateWorkspace(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.applications })
  void queryClient.invalidateQueries({ queryKey: queryKeys.followUps })
  void queryClient.invalidateQueries({ queryKey: queryKeys.activities })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.resumes })
}

type UpdateVariables = {
  id: string
  input: Partial<ApplicationInput>
  activity?: {
    type: ActivityType
    title: string
    description?: string
  }
}

export function useApplicationMutations() {
  const queryClient = useQueryClient()

  const create = useMutation({
    mutationFn: async (input: ApplicationInput) => {
      const id = await createApplication(input)
      if (id) {
        const status = normalizeStatus(input.status)
        await createActivity({
          applicationId: id,
          companyId: input.companyId,
          type: status === "saved" ? "note" : "applied",
          title:
            status === "saved"
              ? `Saved ${input.role}`
              : `Applied to ${input.role}`,
          description:
            status === "saved"
              ? "Added to the pipeline as a saved role."
              : "Application submitted.",
        })
      }
      return id
    },
    onSuccess: () => invalidateWorkspace(queryClient),
  })

  const update = useMutation({
    mutationFn: async ({ id, input, activity }: UpdateVariables) => {
      const updated = await updateApplication(id, input)
      if (activity) {
        const companyId =
          input.companyId ?? updated?.companyId ?? undefined
        await createActivity({
          applicationId: id,
          companyId,
          type: activity.type,
          title: activity.title,
          description: activity.description,
        })
      }
      return updated
    },
    onSuccess: () => invalidateWorkspace(queryClient),
  })

  const remove = useMutation({
    mutationFn: (application: ApplicationView) =>
      deleteApplication(application.id).then(() => application),
    onSuccess: (application) => {
      invalidateWorkspace(queryClient)
      toast.success("Application deleted", {
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        }.`,
      })
    },
    onError: (error: Error) => {
      toast.error("Couldn't delete application", {
        description: error.message,
      })
    },
  })

  const completeFollowUp = useMutation({
    mutationFn: async (application: ApplicationView) => {
      if (application.followUpId) {
        await completeFollowUpRecord(application.followUpId)
      } else {
        await updateApplication(application.id, { followUpAt: "none" })
      }
      await createActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "follow_up",
        title: `Followed up with ${
          application.company?.name ?? "the company"
        }`,
        description: `Marked complete for ${application.role}.`,
      })
      return application
    },
    onSuccess: (application) => {
      invalidateWorkspace(queryClient)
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
      await createActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "status_change",
        title: `Moved to ${statusLabel(status)}`,
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        }.`,
      })
      return { application, status }
    },
    onSuccess: ({ application, status }) => {
      invalidateWorkspace(queryClient)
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
        applications.map(async (application) => {
          await updateApplication(application.id, { status })
          await createActivity({
            applicationId: application.id,
            companyId: application.companyId,
            type: "status_change",
            title: `Moved to ${statusLabel(status)}`,
            description: `${application.role} at ${
              application.company?.name ?? "the company"
            }.`,
          })
        })
      )
      return { applications, status }
    },
    onSuccess: ({ applications, status }) => {
      invalidateWorkspace(queryClient)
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
      void queryClient.invalidateQueries({ queryKey: queryKeys.companies })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CompanyInput> }) =>
      updateCompany(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.companies })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteCompany(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.companies })
      void queryClient.invalidateQueries({ queryKey: queryKeys.applications })
      void queryClient.invalidateQueries({ queryKey: queryKeys.contacts })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })

  return { create, update, remove }
}

export function useCompanyMap(): Map<string, Company> {
  const companies = useCompaniesQuery().data
  return useMemo(
    () => new Map((companies ?? []).map((company) => [company.id, company])),
    [companies]
  )
}
