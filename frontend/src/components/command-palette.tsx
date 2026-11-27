import { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import {
  Building2,
  CalendarClock,
  FileText,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Users,
  BriefcaseBusiness,
} from "lucide-react"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Kbd } from "@/components/common/kbd"
import { CompanyMark } from "@/components/common/company-mark"
import { useWorkspaceData } from "@/hooks/use-workspace-data"
import { useContacts } from "@/hooks/use-contacts"
import { useTheme } from "@/components/theme-provider"
import { statusLabel } from "@/lib/format"
import { useUIStore } from "@/stores/use-ui-store"

function strictFilter(value: string, search: string) {
  const needle = search.trim().toLowerCase()
  if (!needle) return 1
  const haystack = value.toLowerCase()
  return needle
    .split(/\s+/)
    .every((word) => haystack.includes(word))
    ? 1
    : 0
}

export function CommandPalette() {
  const open = useUIStore((state) => state.commandOpen)
  const setOpen = useUIStore((state) => state.setCommandOpen)
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )
  const navigate = useNavigate()
  const { applications, companies } = useWorkspaceData()
  const { contacts } = useContacts()
  const { theme, setTheme } = useTheme()

  const isDark = useMemo(() => {
    if (theme === "dark") return true
    if (theme === "light") return false
    return window.matchMedia("(prefers-color-scheme: dark)").matches
  }, [theme])

  const run = (action: () => void) => {
    setOpen(false)
    window.setTimeout(action, 20)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command palette"
      description="Search applications, companies and contacts, or run a command."
      className="sm:max-w-xl"
    >
      <Command filter={strictFilter}>
        <CommandInput placeholder="Search applications, companies, contacts, or jump to…" />
        <CommandList>
          <CommandEmpty>
            <div className="flex flex-col items-center gap-1 py-4">
              <Search className="size-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Nothing matches that search.
              </span>
            </div>
          </CommandEmpty>

          <CommandGroup heading="Actions">
            <CommandItem
              value="add application new role"
              onSelect={() => run(() => openApplicationForm())}
            >
              <Plus className="size-4 text-muted-foreground" />
              Add application
            </CommandItem>
            <CommandItem
              value="toggle theme dark light appearance"
              onSelect={() => {
                setTheme(isDark ? "light" : "dark")
                setOpen(false)
              }}
            >
              {isDark ? (
                <Sun className="size-4 text-muted-foreground" />
              ) : (
                <Moon className="size-4 text-muted-foreground" />
              )}
              Switch to {isDark ? "light" : "dark"} mode
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Go to">
            <CommandItem
              value="dashboard overview home"
              onSelect={() => run(() => navigate("/dashboard"))}
            >
              <LayoutDashboard className="size-4 text-muted-foreground" />
              Overview
            </CommandItem>
            <CommandItem
              value="applications pipeline roles"
              onSelect={() => run(() => navigate("/applications"))}
            >
              <BriefcaseBusiness className="size-4 text-muted-foreground" />
              Applications
            </CommandItem>
            <CommandItem
              value="resumes versions cvs pdfs"
              onSelect={() => run(() => navigate("/resumes"))}
            >
              <FileText className="size-4 text-muted-foreground" />
              Resumes
            </CommandItem>
            <CommandItem
              value="companies directory"
              onSelect={() => run(() => navigate("/companies"))}
            >
              <Building2 className="size-4 text-muted-foreground" />
              Companies
            </CommandItem>
            <CommandItem
              value="contacts people recruiters"
              onSelect={() => run(() => navigate("/contacts"))}
            >
              <Users className="size-4 text-muted-foreground" />
              Contacts
            </CommandItem>
            <CommandItem
              value="follow ups reminders"
              onSelect={() => run(() => navigate("/follow-ups"))}
            >
              <CalendarClock className="size-4 text-muted-foreground" />
              Follow-ups
            </CommandItem>
            <CommandItem
              value="assistant ai agent chat copilot"
              onSelect={() => run(() => navigate("/assistant"))}
            >
              <Sparkles className="size-4 text-muted-foreground" />
              Assistant
            </CommandItem>
            <CommandItem
              value="settings preferences"
              onSelect={() => run(() => navigate("/settings"))}
            >
              <Settings className="size-4 text-muted-foreground" />
              Settings
            </CommandItem>
          </CommandGroup>

          {applications.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Applications">
                {applications.map((application) => (
                  <CommandItem
                    key={application.id}
                    value={`application ${application.role} ${
                      application.company?.name ?? ""
                    } ${statusLabel(application.status)}`}
                    onSelect={() =>
                      run(() => navigate(`/applications/${application.id}`))
                    }
                    className="gap-2.5"
                  >
                    <CompanyMark
                      name={application.company?.name ?? "?"}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">
                        {application.role}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {application.company?.name ?? "Unknown company"} ·{" "}
                        {statusLabel(application.status)}
                      </span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          {companies.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Companies">
                {companies.map((company) => (
                  <CommandItem
                    key={company.id}
                    value={`company ${company.name} ${company.industry ?? ""} ${
                      company.location ?? ""
                    }`}
                    onSelect={() =>
                      run(() => navigate(`/companies/${company.id}`))
                    }
                    className="gap-2.5"
                  >
                    <CompanyMark name={company.name} size="sm" />
                    <span className="min-w-0 flex-1 truncate">
                      {company.name}
                    </span>
                    {company.location && (
                      <span className="text-[11px] text-muted-foreground">
                        {company.location}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          {contacts.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Contacts">
                {contacts.map((contact) => (
                  <CommandItem
                    key={contact.id}
                    value={`contact ${contact.name} ${contact.designation} ${
                      contact.company?.name ?? ""
                    }`}
                    onSelect={() => run(() => navigate("/contacts"))}
                    className="gap-2.5"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full border border-border bg-muted/60 text-[10px] font-medium">
                      {contact.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">
                        {contact.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {contact.designation}
                        {contact.company ? ` at ${contact.company.name}` : ""}
                      </span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>

        <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            to navigate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            to open
            <Kbd>esc</Kbd>
            to close
          </span>
        </div>
      </Command>
    </CommandDialog>
  )
}
