import { getCompanyMonogram } from "@/lib/format"
import { cn } from "@/lib/utils"

type CompanyMarkProps = {
  name: string
  size?: "sm" | "md" | "lg"
  className?: string
}

const sizeClasses = {
  sm: "size-6 rounded-md text-[10px]",
  md: "size-8 rounded-md text-xs",
  lg: "size-11 rounded-lg text-base",
}

export function CompanyMark({ name, size = "md", className }: CompanyMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-border bg-[var(--ink-wash)] font-heading leading-none tracking-[-0.02em] text-primary",
        sizeClasses[size],
        className
      )}
    >
      {getCompanyMonogram(name)}
    </span>
  )
}
