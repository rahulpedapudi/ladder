import {
  ArrowRightLeft,
  Bell,
  Inbox,
  Mail,
  NotebookPen,
  Phone,
  Send,
  Video,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Activity, ActivityType } from "@/types"

const icons: Record<ActivityType, LucideIcon> = {
  applied: Send,
  email_sent: Mail,
  email_received: Inbox,
  call: Phone,
  interview: Video,
  follow_up: Bell,
  status_change: ArrowRightLeft,
  note: NotebookPen,
}

const tones: Record<ActivityType, string> = {
  applied: "text-primary",
  email_sent: "text-muted-foreground",
  email_received: "text-success",
  call: "text-info",
  interview: "text-warning",
  follow_up: "text-primary",
  status_change: "text-primary",
  note: "text-muted-foreground",
}

export function ActivityTimeline({ activities }: { activities: Activity[] }) {
  return (
    <div>
      {activities.map((activity, index) => {
        const Icon = icons[activity.type]
        return (
          <div key={activity.id} className="relative flex gap-3 pb-5 last:pb-0">
            {index < activities.length - 1 && (
              <span className="absolute top-8 bottom-0 left-[15px] w-px bg-border" />
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card",
                tones[activity.type]
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-[13px] font-medium">{activity.title}</p>
                <time className="tnum text-[10px] text-muted-foreground">
                  {formatDateTime(activity.occurredAt)}
                </time>
              </div>
              {activity.description && (
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {activity.description}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
