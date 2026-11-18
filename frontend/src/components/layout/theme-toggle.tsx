import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

function resolveIsDark(theme: string) {
  if (theme === "dark") return true
  if (theme === "light") return false
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

export function ThemeToggle({
  collapsed = false,
  className,
}: {
  collapsed?: boolean
  className?: string
}) {
  const { theme, setTheme } = useTheme()
  const isDark = resolveIsDark(theme)
  const next = isDark ? "light" : "dark"
  const label = isDark ? "Switch to light mode" : "Switch to dark mode"

  const button = (
    <Button
      variant="ghost"
      onClick={() => setTheme(next)}
      aria-label={label}
      className={cn(
        "h-8 justify-start gap-2.5 px-2 text-[13px] font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "w-8 justify-center px-0",
        className
      )}
    >
      {isDark ? (
        <Sun className="size-4 shrink-0" />
      ) : (
        <Moon className="size-4 shrink-0" />
      )}
      {!collapsed && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
    </Button>
  )

  if (!collapsed) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
