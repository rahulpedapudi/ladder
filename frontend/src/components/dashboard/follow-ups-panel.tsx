import { ArrowUpRight, CalendarCheck2, Check } from "lucide-react"
import { Link } from "react-router-dom"
import { SectionCard } from "@/components/common/section-card"
import { EmptyState } from "@/components/common/empty-state"
import { CompanyMark } from "@/components/common/company-mark"
import { PriorityDot } from "@/components/common/priority-dot"
import { IconButton } from "@/components/common/icon-button"
import { Button } from "@/components/ui/button"
import { useApplicationMutations } from "@/hooks/use-workspace-data"
import { formatDate, formatDueLabel } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { FollowUpView } from "@/types"

export function FollowUpsPanel({
  followUps,
  totalDue,
}: {
  followUps: FollowUpView[]
  totalDue: number
}) {
  const { completeFollowUp } = useApplicationMutations()

  return (
    <SectionCard
      title="Upcoming follow-ups"
      description={
        totalDue > 0
          ? followUps.length < totalDue
            ? `${followUps.length} of ${totalDue} scheduled, soonest first`
            : `${totalDue} scheduled, soonest first`
          : "The next nudges on your list"
      }
      action={
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          nativeButton={false}
          render={<Link to="/follow-ups" />}
        >
          View all
          <ArrowUpRight className="size-3.5" />
        </Button>
      }
      noPadding
    >
      {followUps.length === 0 ? (
        <EmptyState
          compact
          icon={CalendarCheck2}
          title="You're all caught up"
          description="No follow-ups are scheduled. Add one from an application when you're ready to nudge."
          action={
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link to="/applications" />}
            >
              Open applications
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border">
          {followUps.map((item) => (
            <div
              key={item.application.id}
              className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
            >
              <Link
                to={`/applications/${item.application.id}`}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <CompanyMark
                  name={item.application.company?.name ?? "?"}
                  size="md"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-medium">
                      {item.application.company?.name ?? "Unknown company"}
                    </span>
                    <PriorityDot priority={item.priority} />
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.application.role}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-right text-[11px]",
                    item.overdue
                      ? "font-medium text-destructive"
                      : item.dueToday
                        ? "font-medium text-warning"
                        : "text-muted-foreground"
                  )}
                  title={formatDate(item.dueAt)}
                >
                  {formatDueLabel(item.dueAt)}
                </span>
              </Link>
              <IconButton
                label="Mark follow-up complete"
                onClick={() => completeFollowUp.mutate(item.application)}
                disabled={completeFollowUp.isPending}
                className="text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100"
              >
                <Check className="size-3.5" />
              </IconButton>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  )
}
