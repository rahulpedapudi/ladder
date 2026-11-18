import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useQuery } from "@tanstack/react-query"
import {
  CircleAlert,
  Columns3,
  Laptop,
  List,
  Moon,
  RotateCcw,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/common/page-header"
import { SectionCard } from "@/components/common/section-card"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Field } from "@/components/common/field"
import { Kbd } from "@/components/common/kbd"
import { modKeyLabel } from "@/lib/platform"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "@/components/theme-provider"
import { fetchHealth } from "@/services/applications"
import { useUIStore } from "@/stores/use-ui-store"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import { API_BASE } from "@/lib/constants"
import { cn } from "@/lib/utils"

const profileSchema = z.object({
  name: z.string().trim().min(1, "Add your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  headline: z.string().trim().max(120, "Keep it under 120 characters"),
})

type ProfileValues = z.infer<typeof profileSchema>

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
] as const

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const profile = useUIStore((state) => state.profile)
  const setProfile = useUIStore((state) => state.setProfile)
  const sidebarCollapsed = useUIStore((state) => state.sidebarCollapsed)
  const setSidebarCollapsed = useUIStore(
    (state) => state.setSidebarCollapsed
  )
  const viewMode = useUIStore((state) => state.viewMode)
  const setViewMode = useUIStore((state) => state.setViewMode)
  const resetLocalData = useWorkspaceStore((state) => state.resetLocalData)
  const [resetOpen, setResetOpen] = useState(false)

  const health = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    retry: false,
    refetchInterval: 30_000,
  })

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  })

  function saveProfile(values: ProfileValues) {
    setProfile(values)
    toast.success("Profile saved")
  }

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Settings"
        description="Profile, appearance and the data behind this workspace."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,1fr)]">
        <div className="space-y-4">
          <SectionCard
            title="Profile"
            description="Used for the greeting and sidebar identity."
          >
            <form
              onSubmit={form.handleSubmit(saveProfile)}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Name"
                  htmlFor="profile-name"
                  error={form.formState.errors.name?.message}
                  required
                >
                  <Input
                    id="profile-name"
                    {...form.register("name")}
                    aria-invalid={Boolean(form.formState.errors.name)}
                  />
                </Field>
                <Field
                  label="Email"
                  htmlFor="profile-email"
                  error={form.formState.errors.email?.message}
                  required
                >
                  <Input
                    id="profile-email"
                    type="email"
                    {...form.register("email")}
                    aria-invalid={Boolean(form.formState.errors.email)}
                  />
                </Field>
              </div>
              <Field
                label="Headline"
                htmlFor="profile-headline"
                error={form.formState.errors.headline?.message}
                hint="Optional"
              >
                <Input
                  id="profile-headline"
                  placeholder="CS student · internship search"
                  {...form.register("headline")}
                />
              </Field>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  Save profile
                </Button>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            title="Appearance"
            description="Ladder follows your system theme unless you pick one."
          >
            <div className="grid grid-cols-3 gap-2">
              {themes.map((option) => {
                const Icon = option.icon
                const active = theme === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    aria-pressed={active}
                    className={cn(
                      "flex flex-col items-start gap-2 rounded-lg border px-3 py-3 text-left text-xs transition-colors",
                      active
                        ? "border-primary/40 bg-primary/[0.06] text-foreground"
                        : "border-border text-muted-foreground hover:border-input hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    {option.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium">Collapse sidebar</p>
                  <p className="text-[11px] text-muted-foreground">
                    Keep the navigation compact on desktop.
                  </p>
                </div>
                <Switch
                  checked={sidebarCollapsed}
                  onCheckedChange={setSidebarCollapsed}
                  aria-label="Collapse sidebar"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium">
                    Default applications view
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    The view Ladder opens on the applications page.
                  </p>
                </div>
                <div className="flex rounded-lg border border-border bg-card p-0.5">
                  <Button
                    variant={viewMode === "table" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("table")}
                    aria-pressed={viewMode === "table"}
                    className="gap-1.5"
                  >
                    <List className="size-3.5" />
                    Table
                  </Button>
                  <Button
                    variant={viewMode === "board" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("board")}
                    aria-pressed={viewMode === "board"}
                    className="gap-1.5"
                  >
                    <Columns3 className="size-3.5" />
                    Board
                  </Button>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard
            title="API connection"
            description={API_BASE}
            action={
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[10px]",
                  health.isSuccess
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                )}
              >
                {health.isSuccess ? (
                  <Wifi className="size-3" />
                ) : (
                  <WifiOff className="size-3" />
                )}
                {health.isSuccess ? "Connected" : "Offline"}
              </span>
            }
          >
            <div className="space-y-2.5">
              <ConnectionRow
                label="Applications"
                status={health.isSuccess ? "api" : "offline"}
              />
              <ConnectionRow
                label="Companies"
                status={health.isSuccess ? "api" : "offline"}
              />
              <ConnectionRow label="Contacts" status="local" />
              <ConnectionRow label="Activity history" status="local" />
              <ConnectionRow label="Follow-up completion" status="local" />
            </div>
            {health.isError && (
              <p className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-[11px] leading-5 text-muted-foreground">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                Start the backend on port 3000. Applications and companies load
                from the API; the other data stays in this browser.
              </p>
            )}
          </SectionCard>

          <SectionCard
            title="Keyboard"
            description="A few real shortcuts, nothing hidden."
          >
            <dl className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">
                  Open command palette
                </dt>
                <dd className="flex items-center gap-1">
                  <Kbd>{modKeyLabel}</Kbd>
                  <Kbd>K</Kbd>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">
                  Toggle theme outside an input
                </dt>
                <dd>
                  <Kbd>d</Kbd>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">
                  Close dialogs and menus
                </dt>
                <dd>
                  <Kbd>esc</Kbd>
                </dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard
            title="Local data"
            description="Contacts, activity history, work mode and completed follow-ups are stored in this browser."
          >
            <p className="text-xs leading-5 text-muted-foreground">
              Clearing local data removes those records along with locally
              hidden applications. Applications and companies in the API are
              untouched.
            </p>
            <Button
              variant="destructive"
              size="sm"
              className="mt-3"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw className="size-3.5" />
              Clear local data
            </Button>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Clear local data?"
        description="Contacts, activity history, work mode tags, completed follow-ups and locally hidden applications will be cleared from this browser. API records stay in place. Demo contacts and activity may be seeded again on the next load."
        confirmLabel="Clear local data"
        destructive
        onConfirm={() => {
          resetLocalData()
          toast.success("Local data cleared")
          setResetOpen(false)
        }}
      />
    </div>
  )
}

function ConnectionRow({
  label,
  status,
}: {
  label: string
  status: "api" | "local" | "offline"
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs">{label}</span>
      <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <span
          className={cn(
            "size-1.5 rounded-full",
            status === "api"
              ? "bg-success"
              : status === "local"
                ? "bg-warning"
                : "bg-destructive"
          )}
        />
        {status === "api"
          ? "API"
          : status === "local"
            ? "Local"
            : "Unavailable"}
      </span>
    </div>
  )
}
