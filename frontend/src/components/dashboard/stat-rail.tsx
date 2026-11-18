import {
  Activity,
  BadgePercent,
  BriefcaseBusiness,
  MessagesSquare,
  Trophy,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { formatNumber, pluralize } from "@/lib/format"
import type { DashboardStats } from "@/types"
import { cn } from "@/lib/utils"

type Stat = {
  label: string
  value: string
  detail: string
  icon: LucideIcon
  accent?: boolean
}

export function StatRail({ stats }: { stats: DashboardStats }) {
  const items: Stat[] = [
    {
      label: "Total applications",
      value: formatNumber(stats.total),
      detail:
        stats.addedThisWeek > 0
          ? `${pluralize(stats.addedThisWeek, "application")} in the last 7 days`
          : "All applications in one place",
      icon: BriefcaseBusiness,
    },
    {
      label: "Active",
      value: formatNumber(stats.active),
      detail:
        stats.awaitingReply > 0
          ? `${stats.awaitingReply} awaiting a reply for 7+ days`
          : "No applications waiting too long",
      icon: Activity,
    },
    {
      label: "Interviews",
      value: formatNumber(stats.interviews),
      detail:
        stats.offers > 0
          ? `${pluralize(stats.offers, "offer")} so far`
          : "No offers yet",
      icon: MessagesSquare,
    },
    {
      label: "Offers",
      value: formatNumber(stats.offers),
      detail:
        stats.offers > 0
          ? "A decision is waiting"
          : "Keep the conversations moving",
      icon: Trophy,
      accent: stats.offers > 0,
    },
    {
      label: "Response rate",
      value: stats.responseRate === null ? "—" : `${stats.responseRate}%`,
      detail:
        stats.submitted > 0
          ? `${pluralize(
              stats.responses,
              "response"
            )} from ${formatNumber(stats.submitted)} submitted`
          : "No submitted applications yet",
      icon: BadgePercent,
    },
  ]

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-border">
      <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item, index) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className={cn(
                "relative bg-card px-4 py-3.5",
                index === items.length - 1 && "col-span-2 sm:col-span-1"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {item.label}
                </span>
                <Icon
                  className={cn(
                    "size-3.5 shrink-0",
                    item.accent ? "text-success" : "text-muted-foreground/60"
                  )}
                />
              </div>
              <div
                className={cn(
                  "tnum mt-2 text-[27px] leading-none font-medium tracking-[-0.03em]",
                  item.accent && "text-success"
                )}
              >
                {item.value}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                {item.detail}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
