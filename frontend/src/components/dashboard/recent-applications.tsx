import { ArrowUpRight, BriefcaseBusiness } from "lucide-react"
import { Link } from "react-router-dom"
import { SectionCard } from "@/components/common/section-card"
import { EmptyState } from "@/components/common/empty-state"
import { CompanyMark } from "@/components/common/company-mark"
import { StatusBadge } from "@/components/applications/status-badge"
import { Button } from "@/components/ui/button"
import { formatShortDate } from "@/lib/format"
import { useUIStore } from "@/stores/use-ui-store"
import type { ApplicationView } from "@/types"

export function RecentApplications({
  applications,
}: {
  applications: ApplicationView[]
}) {
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )

  return (
    <SectionCard
      title="Recently added"
      description="The newest roles in your pipeline"
      action={
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          nativeButton={false} render={<Link to="/applications" />}
        >
          View all
          <ArrowUpRight className="size-3.5" />
        </Button>
      }
      noPadding
    >
      {applications.length === 0 ? (
        <EmptyState
          compact
          icon={BriefcaseBusiness}
          title="Your pipeline is empty"
          description="Add the first role to start tracking applications and follow-ups."
          action={
            <Button size="sm" onClick={() => openApplicationForm()}>
              Add application
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border">
          {applications.map((application) => (
            <Link
              key={application.id}
              to={`/applications/${application.id}`}
              className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/40 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <CompanyMark
                  name={application.company?.name ?? "?"}
                  size="sm"
                />
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-medium">
                    {application.company?.name ?? "Unknown company"}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {application.role}
                  </span>
                </span>
              </span>
              <StatusBadge status={application.status} className="hidden sm:inline-flex" />
              <span className="tnum text-right text-[11px] text-muted-foreground">
                {formatShortDate(application.appliedAt)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </SectionCard>
  )
}
