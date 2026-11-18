import { Suspense, useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ApplicationFormDialog } from "@/components/applications/application-form-dialog"
import { CommandPalette } from "@/components/command-palette"
import { useWorkspaceSeed } from "@/hooks/use-workspace-seed"
import { useUIStore } from "@/stores/use-ui-store"
import { cn } from "@/lib/utils"
import { MobileMenu } from "./mobile-menu"
import { MobileNav } from "./mobile-nav"
import { MobileTopbar } from "./mobile-topbar"
import { Sidebar } from "./sidebar"

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])
  return null
}

function GlobalShortcuts() {
  const setCommandOpen = useUIStore((state) => state.setCommandOpen)
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen(!useUIStore.getState().commandOpen)
        return
      }
      if (event.key === "Escape") {
        setMobileNavOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [setCommandOpen, setMobileNavOpen])

  return null
}

function RouteFallback() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading page">
      <div className="h-9 w-56 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-80 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 pt-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    </div>
  )
}

export function AppShell() {
  const collapsed = useUIStore((state) => state.sidebarCollapsed)
  useWorkspaceSeed()

  return (
    <TooltipProvider>
      <ScrollToTop />
      <GlobalShortcuts />
      <div className="min-h-svh">
        <Sidebar />
        <div
          className={cn(
            "flex min-h-svh flex-col transition-[padding] duration-200",
            collapsed ? "lg:pl-[68px]" : "lg:pl-[236px]"
          )}
        >
          <MobileTopbar />
          <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
        <MobileNav />
        <MobileMenu />
        <CommandPalette />
        <ApplicationFormDialog />
        <Toaster position="top-right" closeButton />
      </div>
    </TooltipProvider>
  )
}
