import {
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  LayoutDashboard,
  Menu,
} from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { useUIStore } from "@/stores/use-ui-store"
import { cn } from "@/lib/utils"

const items = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Applications", to: "/applications", icon: BriefcaseBusiness },
  { label: "Companies", to: "/companies", icon: Building2 },
  { label: "Follow-ups", to: "/follow-ups", icon: CalendarClock },
]

export function MobileNav() {
  const location = useLocation()
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen)

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const active = location.pathname.startsWith(item.to)
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-7 rounded-full bg-primary" />
              )}
              <Icon className="size-[18px]" />
              {item.label}
            </Link>
          )
        })}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="relative flex h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Open more navigation"
        >
          <Menu className="size-[18px]" />
          More
        </button>
      </div>
    </nav>
  )
}
