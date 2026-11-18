import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"

export function LadderMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 3.5v17M17 3.5v17M7 8h10M7 12.25h10M7 16.5h10"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Logo({
  collapsed = false,
  onClick,
  className,
}: {
  collapsed?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <Link
      to="/dashboard"
      onClick={onClick}
      aria-label="Ladder — go to overview"
      className={cn(
        "flex items-center gap-2.5 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
        <LadderMark className="size-4.5" />
      </span>
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[21px] tracking-[-0.025em]">
            Ladder
          </span>
          <span className="mt-0.5 text-[10px] text-muted-foreground">
            Job search, in order
          </span>
        </span>
      )}
    </Link>
  )
}
