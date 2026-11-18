import { ArrowRight, Check, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useApplicationMutations } from "@/hooks/use-workspace-data"
import { formatDate, formatDueLabel } from "@/lib/format"
import { useUIStore } from "@/stores/use-ui-store"
import { cn } from "@/lib/utils"
import type { FollowUpView } from "@/types"

export function NextMove({ followUp }: { followUp: FollowUpView }) {
  const { completeFollowUp } = useApplicationMutations()

  return (
    <section className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary/[0.045]">
      <div className="absolute inset-y-0 left-0 w-[3px] bg-primary" />
      <div className="flex flex-col gap-3 py-3.5 pr-4 pl-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="text-[11px] font-medium text-primary">
              Next move
            </span>
            <span
              className={cn(
                "text-[11px]",
                followUp.overdue
                  ? "font-medium text-destructive"
                  : followUp.dueToday
                    ? "font-medium text-warning"
                    : "text-muted-foreground"
              )}
            >
              {formatDueLabel(followUp.dueAt)}
            </span>
          </div>
          <p className="mt-1 text-pretty font-heading text-lg leading-snug tracking-[-0.015em] sm:text-xl">
            Follow up with{" "}
            <span className="font-medium">
              {followUp.application.company?.name ?? "the company"}
            </span>{" "}
            about the {followUp.application.role}.
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Scheduled for {formatDate(followUp.dueAt)}. Send a short note and
            log it here.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => completeFollowUp.mutate(followUp.application)}
            disabled={completeFollowUp.isPending}
          >
            <Check className="size-3.5" />
            Mark done
          </Button>
          <Button
            size="sm"
            nativeButton={false} render={<Link to={`/applications/${followUp.application.id}`} />}
          >
            Open application
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </section>
  )
}

export function WelcomePanel() {
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )

  return (
    <section className="relative overflow-hidden rounded-xl border border-border bg-card px-5 py-5 sm:px-6">
      <div className="pointer-events-none absolute top-0 right-0 h-full w-40 opacity-[0.035] surface-grid" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl leading-tight tracking-[-0.02em]">
            Your search starts with one role.
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
            Add an application and Ladder will keep the status, contacts and
            next follow-up in one place.
          </p>
        </div>
        <Button onClick={() => openApplicationForm()} className="w-fit">
          <Plus className="size-3.5" />
          Add application
        </Button>
      </div>
    </section>
  )
}
