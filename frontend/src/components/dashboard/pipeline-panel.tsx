import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import type { CSSProperties } from "react"
import { SectionCard } from "@/components/common/section-card"
import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/constants"
import { formatNumber } from "@/lib/format"
import { useUIStore } from "@/stores/use-ui-store"
import { cn } from "@/lib/utils"
import type { ApplicationStatus } from "@/types"

function stageStyle(status: ApplicationStatus): CSSProperties {
  return { "--stage": `var(--stage-${status})` } as CSSProperties
}

type PipelinePanelProps = {
  counts: Record<ApplicationStatus, number>
  total: number
}

export function PipelinePanel({ counts, total }: PipelinePanelProps) {
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )

  return (
    <SectionCard
      title="Pipeline"
      description="Where every application sits right now"
      action={
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          nativeButton={false} render={<Link to="/applications" />}
        >
          Open board
          <ArrowUpRight className="size-3.5" />
        </Button>
      }
    >
      {total === 0 ? (
        <EmptyState
          compact
          icon={ApplicationIcon}
          title="No applications yet"
          description="Add the first role you're chasing and the pipeline will take shape."
          action={
            <Button size="sm" onClick={() => openApplicationForm()}>
              Add application
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          <div
            className="flex h-2.5 gap-[3px] overflow-hidden rounded-sm"
            role="img"
            aria-label={`Application pipeline: ${APPLICATION_STATUSES.map(
              (status) => `${STATUS_LABELS[status]} ${counts[status]}`
            ).join(", ")}`}
          >
            {APPLICATION_STATUSES.map((status) => {
              const count = counts[status]
              if (count === 0) return null
              return (
                <span
                  key={status}
                  className="stage-bar h-full rounded-[3px]"
                  style={{
                    ...stageStyle(status),
                    flexGrow: count,
                  }}
                  title={`${STATUS_LABELS[status]}: ${count}`}
                />
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
            {APPLICATION_STATUSES.map((status) => {
              const count = counts[status]
              const percentage =
                total > 0 ? Math.round((count / total) * 100) : 0
              return (
                <Link
                  key={status}
                  to={`/applications?status=${status}`}
                  style={stageStyle(status)}
                  className={cn(
                    "group rounded-lg border border-transparent px-2.5 py-2 transition-colors",
                    "hover:border-border hover:bg-muted/50",
                    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="stage-dot size-1.5 rounded-full" />
                    {STATUS_LABELS[status]}
                  </span>
                  <span className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="tnum text-xl leading-none font-medium tracking-[-0.02em]">
                      {formatNumber(count)}
                    </span>
                    <span className="tnum text-[10px] text-muted-foreground">
                      {percentage}%
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </SectionCard>
  )
}

function ApplicationIcon({
  className,
}: {
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 4h8a2 2 0 0 1 2 2v14H6V6a2 2 0 0 1 2-2Z" />
      <path d="M9 9h6M9 13h6M9 17h3" />
    </svg>
  )
}
