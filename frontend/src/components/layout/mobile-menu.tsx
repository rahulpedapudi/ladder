import { Link } from "react-router-dom"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useUIStore } from "@/stores/use-ui-store"
import { Logo } from "./logo"
import { NavLinks } from "./nav-links"
import { ThemeToggle } from "./theme-toggle"

export function MobileMenu() {
  const open = useUIStore((state) => state.mobileNavOpen)
  const setOpen = useUIStore((state) => state.setMobileNavOpen)
  const profile = useUIStore((state) => state.profile)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-[280px] max-w-[85vw] gap-0 p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Browse Ladder and change preferences</SheetDescription>
        </SheetHeader>
        <div className="flex h-16 items-center px-4">
          <Logo onClick={close} />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <NavLinks onNavigate={close} />
        </div>
        <div className="space-y-1 border-t border-border p-3">
          <Link
            to="/settings"
            onClick={close}
            className="flex items-center gap-2.5 rounded-md px-1.5 py-2 hover:bg-muted"
          >
            <span className="flex size-7 items-center justify-center rounded-full border border-border bg-card font-heading text-xs text-primary">
              {profile.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium">
                {profile.name}
              </span>
              <span className="block truncate text-[10px] text-muted-foreground">
                {profile.headline}
              </span>
            </span>
          </Link>
          <ThemeToggle className="hover:bg-muted" />
        </div>
      </SheetContent>
    </Sheet>
  )
}
