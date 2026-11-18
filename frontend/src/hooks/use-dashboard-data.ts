import { useMemo } from "react"
import { differenceInCalendarDays, startOfDay } from "date-fns"
import { useWorkspaceData } from "./use-workspace-data"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import { ACTIVE_STATUSES, RESPONSE_STATUSES } from "@/lib/constants"
import { parseDateValue } from "@/lib/format"
import type {
  ApplicationStatus,
  ApplicationView,
  DashboardStats,
  FollowUpView,
} from "@/types"

export function useDashboardData() {
  const workspace = useWorkspaceData()
  const activities = useWorkspaceStore((state) => state.activities)

  return useMemo(() => {
    const applications = workspace.applications
    const today = startOfDay(new Date())
    const status = (application: ApplicationView) =>
      application.status as ApplicationStatus

    const submitted = applications.filter((item) => status(item) !== "saved")
    const responses = applications.filter((item) =>
      RESPONSE_STATUSES.includes(status(item))
    )
    const active = applications.filter((item) =>
      ACTIVE_STATUSES.includes(status(item))
    )
    const interviews = applications.filter(
      (item) => status(item) === "interview"
    )
    const offers = applications.filter((item) => status(item) === "offer")

    const addedThisWeek = applications.filter((item) => {
      const date = parseDateValue(item.appliedAt)
      if (!date) return false
      const days = differenceInCalendarDays(today, startOfDay(date))
      return days >= 0 && days <= 7
    }).length

    const awaitingReply = applications.filter((item) => {
      if (status(item) !== "applied") return false
      const date = parseDateValue(item.appliedAt)
      if (!date) return false
      return differenceInCalendarDays(today, startOfDay(date)) >= 7
    }).length

    const followUps = applications
      .filter((item) => status(item) !== "rejected")
      .flatMap<FollowUpView>((application) => {
        const dueAt = parseDateValue(application.followUpAt)
        if (!dueAt) return []
        const days = differenceInCalendarDays(startOfDay(dueAt), today)
        return [
          {
            application,
            dueAt,
            priority: application.priority,
            overdue: days < 0,
            dueToday: days === 0,
          },
        ]
      })
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())

    const dueThisWeek = followUps.filter((item) => {
      const days = differenceInCalendarDays(item.dueAt, today)
      return days >= 0 && days <= 7
    })

    const stats: DashboardStats = {
      total: applications.length,
      active: active.length,
      interviews: interviews.length,
      offers: offers.length,
      responseRate:
        submitted.length > 0
          ? Math.round((responses.length / submitted.length) * 100)
          : null,
      submitted: submitted.length,
      responses: responses.length,
      addedThisWeek,
      awaitingReply,
      followUpsDue: dueThisWeek.length,
      followUpsOverdue: followUps.filter((item) => item.overdue).length,
    }

    const stageCounts = applications.reduce<Record<ApplicationStatus, number>>(
      (accumulator, application) => {
        const key = status(application)
        accumulator[key] += 1
        return accumulator
      },
      {
        saved: 0,
        applied: 0,
        screening: 0,
        interview: 0,
        offer: 0,
        rejected: 0,
      }
    )

    const visibleIds = new Set(applications.map((item) => item.id))
    const recentActivities = [...activities]
      .filter(
        (activity) =>
          !activity.applicationId || visibleIds.has(activity.applicationId)
      )
      .sort(
        (a, b) =>
          (parseDateValue(b.occurredAt)?.getTime() ?? 0) -
          (parseDateValue(a.occurredAt)?.getTime() ?? 0)
      )
      .slice(0, 7)

    const recentApplications = [...applications].slice(0, 6)

    const nextFollowUp =
      followUps.find((item) => item.overdue) ??
      followUps.find((item) => item.dueToday) ??
      followUps[0] ??
      null

    return {
      ...workspace,
      stats,
      stageCounts,
      followUps,
      upcomingFollowUps: followUps.slice(0, 5),
      recentActivities,
      recentApplications,
      nextFollowUp,
    }
  }, [activities, workspace])
}
