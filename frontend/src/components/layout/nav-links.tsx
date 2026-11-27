import {
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  FileText,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { NavLink } from "react-router-dom"
import { NAV_ITEMS, SECONDARY_NAV_ITEMS } from "@/lib/constants"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Building2,
  Users,
  CalendarClock,
  Settings,
  Sparkles,
}

type NavLinksProps = {
  collapsed?: boolean
  onNavigate?: () => void
  applicationsCount?: number
  followUpsDue?: number
}

function NavItem({
  to,
  label,
  icon,
  collapsed,
  badge,
  onNavigate,
}: {
  to: string
  label: string
  icon: string
  collapsed?: boolean
  badge?: number
  onNavigate?: () => void
}) {
  const Icon = iconMap[icon] ?? LayoutDashboard
  const link = (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium text-sidebar-foreground/75 transition-colors",
          "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          "focus-visible:ring-3 focus-visible:ring-sidebar-ring/40",
          isActive &&
            "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:top-1/2 before:left-0 before:h-3.5 before:w-0.5 before:-translate-y-1/2 before:rounded-full before:bg-sidebar-primary",
          collapsed && "justify-center px-0"
        )
      }
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && (
        <>
          <span className="truncate">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span className="tnum ml-auto rounded-full bg-sidebar-primary/10 px-1.5 py-0.5 text-[10px] leading-none font-medium text-sidebar-primary">
              {badge}
            </span>
          )}
        </>
      )}
      {collapsed && badge !== undefined && badge > 0 && (
        <span className="absolute top-1.5 right-2 size-1.5 rounded-full bg-sidebar-primary" />
      )}
    </NavLink>
  )

  if (!collapsed) return link
  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export function NavLinks({
  collapsed = false,
  onNavigate,
  applicationsCount,
  followUpsDue,
}: NavLinksProps) {
  return (
    <nav className="space-y-4" aria-label="Main navigation">
      <div className="space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            collapsed={collapsed}
            badge={
              item.to === "/applications"
                ? applicationsCount
                : item.to === "/follow-ups"
                  ? followUpsDue
                  : undefined
            }
            onNavigate={onNavigate}
          />
        ))}
      </div>
      <div className="space-y-0.5 border-t border-sidebar-border pt-4">
        {SECONDARY_NAV_ITEMS.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </nav>
  )
}
