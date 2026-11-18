import type { Priority } from "@/types"
import { cn } from "@/lib/utils"

const priorityStyles: Record<Priority, string> = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground/50",
}

const priorityLabels: Record<Priority, string> = {
  high: "High priority",
  medium: "Due soon",
  low: "Low priority",
}

type PriorityDotProps = {
  priority: Priority
  className?: string
  showLabel?: boolean
}

export function PriorityDot({
  priority,
  className,
  showLabel = false,
}: PriorityDotProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
        className
      )}
      title={priorityLabels[priority]}
    >
      <span
        className={cn("size-1.5 rounded-full", priorityStyles[priority])}
        aria-hidden="true"
      />
      {showLabel && priorityLabels[priority]}
      <span className="sr-only">{priorityLabels[priority]}</span>
    </span>
  )
}
