import { useMemo, useState } from "react"
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Mail,
  Pencil,
  Plus,
  Trash,
  Users,
} from "lucide-react"
import { LinkedInIcon } from "@/components/common/linkedin-icon"
import { Link, useNavigate, useParams } from "react-router-dom"
import { SectionCard } from "@/components/common/section-card"
import { CompanyMark } from "@/components/common/company-mark"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/data-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { StatusBadge } from "@/components/applications/status-badge"
import { CompanyFormDialog } from "@/components/companies/company-form-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useCompanyMutations,
  useWorkspaceData,
} from "@/hooks/use-workspace-data"
import { useContacts } from "@/hooks/use-contacts"
import { useUIStore } from "@/stores/use-ui-store"
import {
  formatShortDate,
  getInitials,
  hostnameFromUrl,
  parseDateValue,
  pluralize,
} from "@/lib/format"
import { ACTIVE_STATUSES } from "@/lib/constants"
import type { ApplicationStatus } from "@/types"

export function CompanyDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const workspace = useWorkspaceData()
  const { remove: removeCompany } = useCompanyMutations()
  const { contacts } = useContacts()
  const openApplicationForm = useUIStore((state) => state.openApplicationForm)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const company = workspace.companies.find((item) => item.id === id)
  const companyApplications = useMemo(
    () =>
      workspace.applications
        .filter((application) => application.companyId === id)
        .sort(
          (a, b) =>
            (parseDateValue(b.appliedAt)?.getTime() ?? 0) -
            (parseDateValue(a.appliedAt)?.getTime() ?? 0)
        ),
    [workspace.applications, id]
  )
  const companyContacts = contacts.filter((contact) => contact.companyId === id)

  if (workspace.isError) {
    return (
      <div className="space-y-4">
        <Link
          to="/companies"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Companies
        </Link>
        <ErrorState onRetry={workspace.refetch} />
      </div>
    )
  }

  if (workspace.isLoading) return <CompanyDetailsSkeleton />

  if (!company) {
    return (
      <div className="page-enter space-y-4">
        <Link
          to="/companies"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Companies
        </Link>
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Building2}
            title="Company not found"
            description="It may not exist yet. Go back to the directory to add it."
            action={
              <Button nativeButton={false} render={<Link to="/companies" />}>
                Back to companies
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const activeCount = companyApplications.filter((application) =>
    ACTIVE_STATUSES.includes(application.status as ApplicationStatus)
  ).length
  const interviewCount = companyApplications.filter(
    (application) => application.status === "interview"
  ).length
  const websiteUrl = company.website
    ? company.website.startsWith("http")
      ? company.website
      : `https://${company.website}`
    : null

  return (
    <div className="page-enter space-y-4">
      <Link
        to="/companies"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All companies
      </Link>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <CompanyMark name={company.name} size="lg" />
          <div className="min-w-0">
            <h1 className="font-heading text-[1.9rem] leading-[1.1] font-normal tracking-[-0.025em] sm:text-[2.25rem]">
              {company.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <span>{company.industry || "Industry not set"}</span>
              <span className="h-3 w-px bg-border" />
              <span>{company.location || "Location not set"}</span>
              {websiteUrl && (
                <>
                  <span className="h-3 w-px bg-border" />
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    {hostnameFromUrl(company.website)}
                    <ExternalLink className="size-3" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-3.5" />
            Edit company
          </Button>

          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash className="size-3.5" />
            Delete
          </Button>

          <Button
            onClick={() =>
              openApplicationForm({ defaultCompanyId: company.id })
            }
          >
            <Plus className="size-3.5" />
            Add application
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        <CompanyMetric
          label="Applications"
          value={String(companyApplications.length)}
        />
        <CompanyMetric label="Active" value={String(activeCount)} />
        <CompanyMetric label="Interviews" value={String(interviewCount)} />
        <CompanyMetric
          label="Contacts"
          value={String(companyContacts.length)}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <SectionCard
          title="Applications"
          description={
            companyApplications.length > 0
              ? `Every role at ${company.name}`
              : "No roles added yet"
          }
          action={
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() =>
                openApplicationForm({ defaultCompanyId: company.id })
              }
            >
              <Plus className="size-3.5" />
              Add
            </Button>
          }
          noPadding
        >
          {companyApplications.length === 0 ? (
            <EmptyState
              compact
              icon={Building2}
              title="No applications yet"
              description={`Add a role at ${company.name} to start tracking the conversation.`}
              className="px-4"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    openApplicationForm({ defaultCompanyId: company.id })
                  }
                >
                  Add application
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-border">
              {companyApplications.map((application) => (
                <Link
                  key={application.id}
                  to={`/applications/${application.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 sm:grid-cols-[1fr_auto_auto]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium">
                      {application.role}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {application.jobType}
                    </span>
                  </span>
                  <StatusBadge status={application.status} />
                  <span className="tnum hidden text-right text-[11px] text-muted-foreground sm:block">
                    {formatShortDate(application.appliedAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Contacts"
          description={
            companyContacts.length > 0
              ? `${pluralize(companyContacts.length, "person", "people")} at ${company.name}`
              : "Recruiters and hiring managers"
          }
          action={
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              nativeButton={false}
              render={<Link to={`/contacts?company=${company.id}&new=1`} />}
            >
              <Plus className="size-3.5" />
              Add
            </Button>
          }
          noPadding
        >
          {companyContacts.length === 0 ? (
            <EmptyState
              compact
              icon={Users}
              title="No contacts yet"
              description="Add a recruiter or hiring manager so you know who to follow up with."
              className="px-4"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link to={`/contacts?company=${company.id}&new=1`} />}
                >
                  Add a contact
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-border">
              {companyContacts.map((contact) => (
                <div key={contact.id} className="px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 text-[10px] font-medium">
                      {getInitials(contact.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[12px] font-medium">
                          {contact.name}
                        </p>
                        <div className="flex shrink-0 gap-1">
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              aria-label={`Email ${contact.name}`}
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <Mail className="size-3.5" />
                            </a>
                          )}
                          {contact.linkedinUrl && (
                            <a
                              href={contact.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open ${contact.name} on LinkedIn`}
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            >
                              <LinkedInIcon className="size-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {contact.designation || "Contact"}
                      </p>
                      {contact.email && (
                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                          {contact.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <CompanyFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        company={company}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this company?"
        description={`${company.name} and every application and contact attached to it will be permanently deleted.`}
        confirmLabel="Delete company"
        destructive
        pending={removeCompany.isPending}
        onConfirm={async () => {
          try {
            await removeCompany.mutateAsync(company.id)
            setDeleteOpen(false)
            navigate("/companies")
          } catch {
            // The mutation surfaces the error through React Query; keep the
            // dialog open so the user can retry.
          }
        }}
      />
    </div>
  )
}

function CompanyMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-4 py-3">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="tnum mt-1 text-xl leading-none font-medium tracking-[-0.02em]">
        {value}
      </p>
    </div>
  )
}

function CompanyDetailsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading company">
      <Skeleton className="h-3 w-24" />
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2 bg-card p-3">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
