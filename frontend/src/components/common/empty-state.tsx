import type { ComponentType } from "react"
import { cn } from "@/lib/utils"

type EmptyStateProps = {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  action?: React.ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start",
        compact ? "gap-2.5 px-5 py-4" : "gap-3 px-5 py-10 sm:px-8",
        className
      )}
    >
      <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
        <Icon className="size-4" />
      </div>
      <div>
        <h3
          className={cn(
            "font-heading tracking-[-0.015em]",
            compact ? "text-lg" : "text-xl"
          )}
        >
          {title}
        </h3>
        <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
