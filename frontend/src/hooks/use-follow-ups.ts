import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { differenceInCalendarDays, startOfDay } from "date-fns"
import {
  deleteFollowUp,
  fetchFollowUps,
  scheduleFollowUp,
  updateFollowUp,
} from "@/services/followups"
import { createActivity } from "@/services/activities"
import {
  getApplicationPriority,
  queryKeys,
  useWorkspaceData,
} from "./use-workspace-data"
import {
  formatDate,
  normalizeJobType,
  normalizeStatus,
  normalizeWorkMode,
  parseDateValue,
} from "@/lib/format"
import type {
  Application,
  ApplicationView,
  CompletedFollowUp,
  FollowUpRecord,
  FollowUpView,
} from "@/types"

export function useFollowUpsQuery() {
  return useQuery({
    queryKey: queryKeys.followUps,
    queryFn: () => fetchFollowUps({ status: "all" }),
    staleTime: 20_000,
    retry: 1,
  })
}

function enrichApplication(
  application: Application & { company: FollowUpRecord["application"]["company"] },
  workspaceApps: ApplicationView[]
): ApplicationView {
  const existing = workspaceApps.find((item) => item.id === application.id)
  if (existing) return existing

  return {
    ...application,
    status: normalizeStatus(application.status),
    jobType: normalizeJobType(application.jobType),
    workMode: normalizeWorkMode(application.workMode) ?? null,
    priority: getApplicationPriority(application),
  }
}

export function useFollowUps() {
  const workspace = useWorkspaceData()
  const followUpsQuery = useFollowUpsQuery()

  const derived = useMemo(() => {
    const today = startOfDay(new Date())
    const records = followUpsQuery.data ?? []

    const active = records
      .filter((record) => !record.completedAt)
      .flatMap<FollowUpView>((record) => {
        const dueAt = parseDateValue(record.dueAt)
        if (!dueAt) return []
        const application = enrichApplication(
          record.application,
          workspace.applications
        )
        if (application.status === "rejected") return []
        const days = differenceInCalendarDays(startOfDay(dueAt), today)
        return [
          {
            id: record.id,
            application,
            dueAt,
            priority: application.priority,
            overdue: days < 0,
            dueToday: days === 0,
          },
        ]
      })
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())

    const completed = records
      .filter(
        (record): record is FollowUpRecord & { completedAt: string } =>
          Boolean(record.completedAt)
      )
      .map<CompletedFollowUp>((record) => ({
        id: record.id,
        applicationId: record.applicationId,
        companyName: record.application.company?.name ?? "Unknown company",
        role: record.application.role,
        dueAt: record.dueAt,
        completedAt: record.completedAt,
      }))
      .sort(
        (a, b) =>
          (parseDateValue(b.completedAt)?.getTime() ?? 0) -
          (parseDateValue(a.completedAt)?.getTime() ?? 0)
      )

    const overdue = active.filter((item) => item.overdue)
    const todayItems = active.filter((item) => item.dueToday)
    const thisWeek = active.filter((item) => {
      const days = differenceInCalendarDays(item.dueAt, today)
      return days > 0 && days <= 7
    })
    const later = active.filter(
      (item) => differenceInCalendarDays(item.dueAt, today) > 7
    )

    return {
      followUps: active,
      overdue,
      today: todayItems,
      thisWeek,
      later,
      completed,
    }
  }, [followUpsQuery.data, workspace.applications])

  return {
    ...workspace,
    ...derived,
    isLoading: workspace.isLoading || followUpsQuery.isLoading,
    isError: workspace.isError || followUpsQuery.isError,
    error: workspace.error ?? followUpsQuery.error,
    refetch: () => {
      workspace.refetch()
      void followUpsQuery.refetch()
    },
  }
}

function invalidateFollowUps(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.followUps })
  void queryClient.invalidateQueries({ queryKey: queryKeys.applications })
  void queryClient.invalidateQueries({ queryKey: queryKeys.activities })
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
}

export function useFollowUpMutations() {
  const queryClient = useQueryClient()

  const schedule = useMutation({
    mutationFn: async ({
      application,
      dueAt,
    }: {
      application: ApplicationView
      dueAt: string
    }) => {
      await scheduleFollowUp({ applicationId: application.id, dueAt })
      await createActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "follow_up",
        title: `Follow-up scheduled for ${formatDate(dueAt)}`,
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        }.`,
      })
      return application
    },
    onSuccess: () => invalidateFollowUps(queryClient),
  })

  const reschedule = useMutation({
    mutationFn: async ({
      followUpId,
      application,
      dueAt,
    }: {
      followUpId: string
      application: ApplicationView
      dueAt: string
    }) => {
      await updateFollowUp(followUpId, { dueAt })
      await createActivity({
        applicationId: application.id,
        companyId: application.companyId,
        type: "follow_up",
        title: `Follow-up rescheduled for ${formatDate(dueAt)}`,
        description: `${application.role} at ${
          application.company?.name ?? "the company"
        }.`,
      })
      return application
    },
    onSuccess: () => invalidateFollowUps(queryClient),
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteFollowUp(id),
    onSuccess: () => invalidateFollowUps(queryClient),
  })

  return { schedule, reschedule, remove }
}
