import { useMemo } from "react"
import { differenceInCalendarDays, startOfDay } from "date-fns"
import { useWorkspaceData } from "./use-workspace-data"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import { parseDateValue } from "@/lib/format"
import type { FollowUpView } from "@/types"

export function useFollowUps() {
  const workspace = useWorkspaceData()
  const completedFollowUps = useWorkspaceStore(
    (state) => state.completedFollowUps
  )

  return useMemo(() => {
    const today = startOfDay(new Date())

    const active = workspace.applications
      .filter((application) => application.status !== "rejected")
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
      ...workspace,
      followUps: active,
      overdue,
      today: todayItems,
      thisWeek,
      later,
      completed: completedFollowUps,
    }
  }, [workspace, completedFollowUps])
}
