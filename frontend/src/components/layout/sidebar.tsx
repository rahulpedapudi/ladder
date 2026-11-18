import { differenceInCalendarDays, startOfDay } from "date-fns"
import { ChevronsLeft, ChevronsRight, Search } from "lucide-react"
import { Link } from "react-router-dom"
import { Kbd } from "@/components/common/kbd"
import { commandKeyLabel } from "@/lib/platform"
import { useWorkspaceData } from "@/hooks/use-workspace-data"
import { parseDateValue } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/stores/use-ui-store"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Logo } from "./logo"
import { NavLinks } from "./nav-links"
import { ThemeToggle } from "./theme-toggle"

function useNavCounts() {
  const { applications } = useWorkspaceData()
  const today = startOfDay(new Date())
  const followUpsDue = applications.filter((application) => {
    if (application.status === "rejected") return false
    const date = parseDateValue(application.followUpAt)
    if (!date) return false
    return differenceInCalendarDays(today, startOfDay(date)) >= 0
  }).length
  return { applicationsCount: applications.length, followUpsDue }
}

export function Sidebar() {
  const collapsed = useUIStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)
  const setCommandOpen = useUIStore((state) => state.setCommandOpen)
  const profile = useUIStore((state) => state.profile)
  const { applicationsCount, followUpsDue } = useNavCounts()

  const collapseButton = (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className={cn(
        "flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "w-8 justify-center px-0"
      )}
    >
      {collapsed ? (
        <ChevronsRight className="size-4" />
      ) : (
        <ChevronsLeft className="size-4" />
      )}
      {!collapsed && <span>Collapse</span>}
    </button>
  )

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar lg:flex",
        collapsed ? "w-[68px]" : "w-[236px]"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center px-4",
          collapsed && "justify-center px-0"
        )}
      >
        <Logo collapsed={collapsed} />
      </div>

      <div className={cn("px-3", collapsed && "px-2.5")}>
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-lg border border-sidebar-border bg-card/70 px-2 text-left text-xs text-muted-foreground transition-colors hover:border-input hover:text-foreground",
            collapsed && "justify-center px-0"
          )}
          aria-label="Open command palette"
        >
          <Search className="size-3.5 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1">Search or jump to</span>
              <Kbd className="bg-background/60">{commandKeyLabel}</Kbd>
            </>
          )}
        </button>
      </div>

      <div className="mt-6 flex-1 overflow-y-auto px-3 pb-4 scrollbar-subtle">
        <NavLinks
          collapsed={collapsed}
          applicationsCount={applicationsCount}
          followUpsDue={followUpsDue}
        />
      </div>

      <div
        className={cn(
          "space-y-1 border-t border-sidebar-border p-3",
          collapsed && "px-2.5"
        )}
      >
        <Link
          to="/settings"
          className={cn(
            "flex h-9 items-center gap-2.5 rounded-md px-1.5 transition-colors hover:bg-sidebar-accent",
            collapsed && "w-9 justify-center px-0"
          )}
          aria-label="Open profile settings"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-sidebar-border bg-card font-heading text-[11px] text-primary">
            {profile.name.slice(0, 1).toUpperCase()}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium">
                {profile.name}
              </span>
              <span className="block truncate text-[10px] text-muted-foreground">
                {profile.headline}
              </span>
            </span>
          )}
        </Link>

        <ThemeToggle collapsed={collapsed} />

        {collapsed ? (
          <Tooltip>
            <TooltipTrigger render={collapseButton} />
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        ) : (
          collapseButton
        )}
      </div>
    </aside>
  )
}
