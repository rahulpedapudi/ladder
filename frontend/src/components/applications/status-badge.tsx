import { Check, ChevronDown } from "lucide-react"
import type { CSSProperties } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/constants"
import { normalizeStatus } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ApplicationStatus } from "@/types"

function stageStyle(status: ApplicationStatus): CSSProperties {
  return { "--stage": `var(--stage-${status})` } as CSSProperties
}

type StatusBadgeProps = {
  status: string
  className?: string
  dot?: boolean
}

export function StatusBadge({
  status,
  className,
  dot = true,
}: StatusBadgeProps) {
  const normalized = normalizeStatus(status)
  return (
    <span
      style={stageStyle(normalized)}
      className={cn(
        "stage-soft inline-flex h-5 shrink-0 items-center gap-1.5 rounded-md border px-1.5 text-[11px] font-medium whitespace-nowrap",
        className
      )}
    >
      {dot && <span className="stage-dot size-1.5 rounded-full" />}
      {STATUS_LABELS[normalized]}
    </span>
  )
}

type StatusMenuProps = {
  value: string
  onChange: (status: ApplicationStatus) => void
  disabled?: boolean
  className?: string
}

export function StatusMenu({
  value,
  onChange,
  disabled,
  className,
}: StatusMenuProps) {
  const current = normalizeStatus(value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            aria-label={`Status: ${STATUS_LABELS[current]}. Change status`}
            className={cn("h-7 gap-1 px-1.5", className)}
          />
        }
      >
        <StatusBadge status={current} />
        <ChevronDown className="size-3 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {APPLICATION_STATUSES.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => onChange(status)}
            disabled={status === current}
            className="gap-2"
          >
            <span
              className="stage-dot size-2 rounded-full"
              style={stageStyle(status)}
            />
            {STATUS_LABELS[status]}
            {status === current && (
              <Check className="ml-auto size-3.5 text-muted-foreground" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { stageStyle }
