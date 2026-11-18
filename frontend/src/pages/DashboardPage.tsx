import { format } from "date-fns"
import { Plus, Search } from "lucide-react"
import { Kbd } from "@/components/common/kbd"
import { ErrorState } from "@/components/common/data-state"
import { ActivityPanel } from "@/components/dashboard/activity-panel"
import { FollowUpsPanel } from "@/components/dashboard/follow-ups-panel"
import { NextMove, WelcomePanel } from "@/components/dashboard/next-move"
import { PipelinePanel } from "@/components/dashboard/pipeline-panel"
import { RecentApplications } from "@/components/dashboard/recent-applications"
import { StatRail } from "@/components/dashboard/stat-rail"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboardData } from "@/hooks/use-dashboard-data"
import { greetingForHour, pluralize } from "@/lib/format"
import { commandKeyLabel } from "@/lib/platform"
import { useUIStore } from "@/stores/use-ui-store"

export function DashboardPage() {
  const data = useDashboardData()
  const profile = useUIStore((state) => state.profile)
  const setCommandOpen = useUIStore((state) => state.setCommandOpen)
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )

  const now = new Date()
  const firstName = profile.name.split(" ")[0] || profile.name
  const companyCount = new Set(
    data.applications.map((application) => application.companyId)
  ).size

  const summary =
    data.stats.total === 0
      ? "A clear view of every application, conversation and follow-up."
      : `${pluralize(data.stats.total, "application")} across ${pluralize(
          companyCount,
          "company",
          "companies"
        )}. ${
          data.stats.followUpsOverdue > 0
            ? `${pluralize(
                data.stats.followUpsOverdue,
                "follow-up is",
                "follow-ups are"
              )} overdue.`
            : data.stats.followUpsDue > 0
              ? `${pluralize(
                  data.stats.followUpsDue,
                  "follow-up is",
                  "follow-ups are"
                )} due this week.`
              : "No follow-ups are waiting."
        }`

  return (
    <div className="space-y-5 page-enter">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-[2.1rem] leading-[1.08] font-normal tracking-[-0.03em] text-balance sm:text-[2.5rem]">
            {greetingForHour(now.getHours())}, {firstName}.
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            {summary}
          </p>
          <p className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-px w-5 bg-border" />
            <time dateTime={format(now, "yyyy-MM-dd")}>
              {format(now, "EEEE, d MMMM")}
            </time>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCommandOpen(true)}
            className="gap-2"
          >
            <Search className="size-3.5" />
            Search
            <Kbd className="ml-1 hidden sm:inline-flex">{commandKeyLabel}</Kbd>
          </Button>
          <Button onClick={() => openApplicationForm()}>
            <Plus className="size-3.5" />
            Add application
          </Button>
        </div>
      </header>

      {data.isError ? (
        <ErrorState onRetry={data.refetch} />
      ) : data.isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          {data.stats.total === 0 ? (
            <WelcomePanel />
          ) : data.nextFollowUp ? (
            <NextMove followUp={data.nextFollowUp} />
          ) : null}

          <StatRail stats={data.stats} />

          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,1fr)]">
            <PipelinePanel
              counts={data.stageCounts}
              total={data.stats.total}
            />
            <FollowUpsPanel
              followUps={data.upcomingFollowUps}
              totalDue={data.followUps.length}
            />
            <RecentApplications applications={data.recentApplications} />
            <ActivityPanel activities={data.recentActivities} />
          </div>
        </>
      )}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading overview">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="space-y-3 bg-card p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-10" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,1fr)]">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-44" />
            <div className="space-y-2 pt-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-5/6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
