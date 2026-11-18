import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Option = {
  value: string
  label: string
}

type FilterSelectProps = {
  value: string
  onChange: (value: string) => void
  options: Option[]
  placeholder?: string
  ariaLabel: string
  className?: string
}

export function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  className,
}: FilterSelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-8 w-full appearance-none rounded-lg border border-input bg-transparent py-1 pr-7 pl-2.5 text-sm transition-colors outline-none",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "dark:bg-input/30",
          !value && "text-muted-foreground"
        )}
      >
        <option value="">{placeholder ?? "All"}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
