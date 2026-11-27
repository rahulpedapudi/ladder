import { useState } from "react"
import {
  CalendarCheck2,
  CalendarClock,
  Check,
  Plus,
} from "lucide-react"
import { Link } from "react-router-dom"
import { PageHeader } from "@/components/common/page-header"
import { SectionCard } from "@/components/common/section-card"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/data-state"
import { CompanyMark } from "@/components/common/company-mark"
import { PriorityDot } from "@/components/common/priority-dot"
import { IconButton } from "@/components/common/icon-button"
import { FollowUpDialog } from "@/components/applications/follow-up-dialog"
import { ScheduleFollowUpDialog } from "@/components/follow-ups/schedule-follow-up-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useApplicationMutations,
} from "@/hooks/use-workspace-data"
import { useFollowUps } from "@/hooks/use-follow-ups"
import { useUIStore } from "@/stores/use-ui-store"
import {
  formatDate,
  formatDueLabel,
  formatRelative,
  formatShortDate,
  pluralize,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ApplicationView, FollowUpView } from "@/types"

export function FollowUpsPage() {
  const data = useFollowUps()
  const { completeFollowUp } = useApplicationMutations()
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [rescheduleApp, setRescheduleApp] =
    useState<ApplicationView | null>(null)

  const hasApplications = data.applications.length > 0
  const totalActive = data.followUps.length

  const description =
    !hasApplications
      ? "Add an application first, then schedule the first nudge."
      : totalActive === 0
        ? "Nothing due. Schedule a follow-up from any application when you're ready to nudge."
        : data.overdue.length > 0
          ? `${pluralize(
              data.overdue.length,
              "follow-up is",
              "follow-ups are"
            )} overdue${
              data.today.length > 0
                ? `, and ${data.today.length} ${
                    data.today.length === 1 ? "is" : "are"
                  } due today.`
                : "."
            }`
          : `${pluralize(totalActive, "follow-up")} scheduled. ${
              data.today.length > 0
                ? `${data.today.length} due today.`
                : "Nothing due today."
            }`

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Follow-ups"
        description={description}
        actions={
          hasApplications ? (
            <Button onClick={() => setScheduleOpen(true)}>
              <Plus className="size-3.5" />
              Schedule follow-up
            </Button>
          ) : (
            <Button onClick={() => openApplicationForm()}>
              <Plus className="size-3.5" />
              Add application
            </Button>
          )
        }
      />

      {data.isError ? (
        <ErrorState onRetry={data.refetch} />
      ) : data.isLoading ? (
        <FollowUpsSkeleton />
      ) : (
        <>
          {(totalActive > 0 || data.completed.length > 0) && (
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
              <FollowUpMetric
                label="Overdue"
                value={data.overdue.length}
                tone={data.overdue.length > 0 ? "danger" : undefined}
              />
              <FollowUpMetric
                label="Today"
                value={data.today.length}
                tone={data.today.length > 0 ? "warning" : undefined}
              />
              <FollowUpMetric label="Next 7 days" value={data.thisWeek.length} />
              <FollowUpMetric label="Completed" value={data.completed.length} />
            </div>
          )}

          {totalActive === 0 ? (
            <div className="rounded-xl border border-border bg-card">
              <EmptyState
                icon={CalendarCheck2}
                title="You're all caught up"
                description={
                  hasApplications
                    ? "No follow-ups are due. Schedule one from an application when you're ready to check in."
                    : "Once you add an application, you can schedule a follow-up and Ladder will keep it in view."
                }
                action={
                  hasApplications ? (
                    <Button
                      variant="outline"
                      onClick={() => setScheduleOpen(true)}
                    >
                      <Plus className="size-3.5" />
                      Schedule follow-up
                    </Button>
                  ) : (
                    <Button onClick={() => openApplicationForm()}>
                      <Plus className="size-3.5" />
                      Add application
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            <div className="space-y-4">
              <FollowUpGroup
                title="Overdue"
                description="Past the date you set. Clear these first."
                items={data.overdue}
                tone="danger"
                onComplete={(application) =>
                  completeFollowUp.mutate(application)
                }
                onReschedule={setRescheduleApp}
                pending={completeFollowUp.isPending}
              />
              <FollowUpGroup
                title="Due today"
                description="A short note is enough to keep the thread warm."
                items={data.today}
                tone="warning"
                onComplete={(application) =>
                  completeFollowUp.mutate(application)
                }
                onReschedule={setRescheduleApp}
                pending={completeFollowUp.isPending}
              />
              <FollowUpGroup
                title="Next 7 days"
                description="Coming up soon."
                items={data.thisWeek}
                onComplete={(application) =>
                  completeFollowUp.mutate(application)
                }
                onReschedule={setRescheduleApp}
                pending={completeFollowUp.isPending}
              />
              <FollowUpGroup
                title="Later"
                description="Scheduled beyond the next week."
                items={data.later}
                onComplete={(application) =>
                  completeFollowUp.mutate(application)
                }
                onReschedule={setRescheduleApp}
                pending={completeFollowUp.isPending}
              />
            </div>
          )}

          {data.completed.length > 0 && (
            <SectionCard
              title="Completed"
              description="A record of follow-ups you've marked done"
              noPadding
            >
              <div className="divide-y divide-border">
                {data.completed.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-success/30 bg-success/10 text-success">
                      <Check className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium">
                        {item.companyName}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {item.role}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[10px] text-muted-foreground">
                      <span className="block">
                        {formatRelative(item.completedAt)}
                      </span>
                      <span className="block">
                        Due {formatShortDate(item.dueAt)}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {data.completed.length > 8 && (
            <p className="text-center text-[11px] text-muted-foreground">
              Showing the 8 most recent completed follow-ups.
            </p>
          )}
        </>
      )}

      <ScheduleFollowUpDialog
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
      />
      {rescheduleApp && (
        <FollowUpDialog
          open={Boolean(rescheduleApp)}
          onOpenChange={(open) => {
            if (!open) setRescheduleApp(null)
          }}
          application={rescheduleApp}
        />
      )}
    </div>
  )
}

function FollowUpGroup({
  title,
  description,
  items,
  tone,
  onComplete,
  onReschedule,
  pending,
}: {
  title: string
  description: string
  items: FollowUpView[]
  tone?: "danger" | "warning"
  onComplete: (application: ApplicationView) => void
  onReschedule: (application: ApplicationView) => void
  pending: boolean
}) {
  if (items.length === 0) return null

  return (
    <SectionCard
      title={
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "size-1.5 rounded-full",
              tone === "danger"
                ? "bg-destructive"
                : tone === "warning"
                  ? "bg-warning"
                  : "bg-muted-foreground/40"
            )}
          />
          {title}
          <span className="tnum text-[11px] font-normal text-muted-foreground">
            {items.length}
          </span>
        </span>
      }
      description={description}
      noPadding
    >
      <div className="divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.application.id}
            className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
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
                <span className="block truncate text-[11px] text-muted-foreground">
                  {item.application.role}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span
                  className={cn(
                    "block text-[11px]",
                    item.overdue
                      ? "font-medium text-destructive"
                      : item.dueToday
                        ? "font-medium text-warning"
                        : "text-muted-foreground"
                  )}
                >
                  {formatDueLabel(item.dueAt)}
                </span>
                <span className="tnum block text-[10px] text-muted-foreground">
                  {formatDate(item.dueAt)}
                </span>
              </span>
            </Link>
            <div className="flex shrink-0 items-center gap-0.5">
              <IconButton
                label="Mark follow-up complete"
                onClick={() => onComplete(item.application)}
                disabled={pending}
                className="text-muted-foreground opacity-60 group-hover:opacity-100"
              >
                <Check className="size-3.5" />
              </IconButton>
              <IconButton
                label="Reschedule follow-up"
                onClick={() => onReschedule(item.application)}
                className="text-muted-foreground opacity-60 group-hover:opacity-100"
              >
                <CalendarClock className="size-3.5" />
              </IconButton>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}

function FollowUpMetric({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone?: "danger" | "warning"
}) {
  return (
    <div className="bg-card px-4 py-3">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "tnum mt-1 text-xl leading-none font-medium tracking-[-0.02em]",
          tone === "danger"
            ? "text-destructive"
            : tone === "warning"
              ? "text-warning"
              : undefined
        )}
      >
        {value}
      </p>
    </div>
  )
}

function FollowUpsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading follow-ups">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2 bg-card p-3">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  )
}
