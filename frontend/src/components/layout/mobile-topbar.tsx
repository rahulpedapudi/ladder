import { Menu, Plus, Search } from "lucide-react"
import { IconButton } from "@/components/common/icon-button"
import { useUIStore } from "@/stores/use-ui-store"
import { Logo } from "./logo"

export function MobileTopbar() {
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen)
  const setCommandOpen = useUIStore((state) => state.setCommandOpen)
  const openApplicationForm = useUIStore((state) => state.openApplicationForm)

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background px-3 lg:hidden">
      <IconButton
        label="Open menu"
        side="bottom"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu className="size-4" />
      </IconButton>
      <Logo className="scale-95" />
      <div className="ml-auto flex items-center gap-1">
        <IconButton
          label="Search"
          side="bottom"
          onClick={() => setCommandOpen(true)}
        >
          <Search className="size-4" />
        </IconButton>
        <IconButton
          label="Add application"
          side="bottom"
          onClick={() => openApplicationForm()}
        >
          <Plus className="size-4" />
        </IconButton>
      </div>
    </header>
  )
}
