import { useQuery } from "@tanstack/react-query"
import { fetchDashboardStats } from "@/services/dashboard"
import { useActivities } from "./use-activities"
import { useFollowUps } from "./use-follow-ups"
import { queryKeys } from "./use-workspace-data"
import type { DashboardStats } from "@/types"

export function useDashboardData() {
  const workspace = useFollowUps()
  const statsQuery = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: fetchDashboardStats,
    staleTime: 15_000,
    retry: 1,
  })
  const activitiesQuery = useActivities({ limit: 7 })

  const stats: DashboardStats = statsQuery.data ?? {
    total: 0,
    active: 0,
    interviews: 0,
    offers: 0,
    responseRate: null,
    submitted: 0,
    responses: 0,
    addedThisWeek: 0,
    awaitingReply: 0,
    followUpsDue: 0,
    followUpsOverdue: 0,
    followUpsToday: 0,
    followUpsScheduled: 0,
    stageCounts: {
      saved: 0,
      applied: 0,
      screening: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    },
  }

  const nextFollowUp =
    workspace.overdue[0] ??
    workspace.today[0] ??
    workspace.followUps[0] ??
    null

  return {
    ...workspace,
    stats,
    stageCounts: stats.stageCounts,
    upcomingFollowUps: workspace.followUps.slice(0, 5),
    recentActivities: (activitiesQuery.data ?? []).slice(0, 7),
    recentApplications: workspace.applications.slice(0, 6),
    nextFollowUp,
    isLoading:
      workspace.isLoading ||
      statsQuery.isLoading ||
      activitiesQuery.isLoading,
    isError:
      workspace.isError || statsQuery.isError || activitiesQuery.isError,
    error: workspace.error ?? statsQuery.error ?? activitiesQuery.error,
    refetch: () => {
      workspace.refetch()
      void statsQuery.refetch()
      void activitiesQuery.refetch()
    },
  }
}
