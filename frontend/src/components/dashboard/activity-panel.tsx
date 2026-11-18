import {
  ArrowRightLeft,
  Bell,
  Inbox,
  Mail,
  NotebookPen,
  Phone,
  Send,
  Sparkles,
  Video,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { SectionCard } from "@/components/common/section-card"
import { EmptyState } from "@/components/common/empty-state"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Activity, ActivityType } from "@/types"

const activityIcons: Record<ActivityType, LucideIcon> = {
  applied: Send,
  email_sent: Mail,
  email_received: Inbox,
  call: Phone,
  interview: Video,
  follow_up: Bell,
  status_change: ArrowRightLeft,
  note: NotebookPen,
}

const activityTone: Record<ActivityType, string> = {
  applied: "text-primary",
  email_sent: "text-muted-foreground",
  email_received: "text-success",
  call: "text-info",
  interview: "text-warning",
  follow_up: "text-primary",
  status_change: "text-primary",
  note: "text-muted-foreground",
}

export function ActivityPanel({ activities }: { activities: Activity[] }) {
  return (
    <SectionCard
      title="Recent activity"
      description="The latest movement across your search"
      noPadding
    >
      {activities.length === 0 ? (
        <EmptyState
          compact
          icon={Sparkles}
          title="No activity yet"
          description="Submissions, replies, interviews and follow-ups will appear here as they happen."
        />
      ) : (
        <div className="px-4 py-3">
          {activities.map((activity, index) => {
            const Icon = activityIcons[activity.type]
            const content = (
              <div className="relative flex gap-3 pb-3.5 last:pb-0">
                {index < activities.length - 1 && (
                  <span className="absolute top-7 bottom-0 left-[13px] w-px bg-border" />
                )}
                <span
                  className={cn(
                    "relative z-10 flex size-[27px] shrink-0 items-center justify-center rounded-full border border-border bg-card",
                    activityTone[activity.type]
                  )}
                >
                  <Icon className="size-3" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[12px] font-medium">
                      {activity.title}
                    </p>
                    <time
                      className="shrink-0 text-[10px] text-muted-foreground"
                      title={activity.occurredAt}
                    >
                      {formatRelative(activity.occurredAt)}
                    </time>
                  </div>
                  {activity.description && (
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground">
                      {activity.description}
                    </p>
                  )}
                </div>
              </div>
            )

            if (!activity.applicationId) {
              return <div key={activity.id}>{content}</div>
            }

            return (
              <Link
                key={activity.id}
                to={`/applications/${activity.applicationId}`}
                className="block rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {content}
              </Link>
            )
          })}
        </div>
      )}
    </SectionCard>
  )
}
