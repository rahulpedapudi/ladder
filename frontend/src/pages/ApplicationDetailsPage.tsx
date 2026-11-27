import { useState } from "react"
import {
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  ExternalLink,
  FileText,
  Mail,
  NotebookPen,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { LinkedInIcon } from "@/components/common/linkedin-icon"
import { Link, useNavigate, useParams } from "react-router-dom"
import { PageHeader } from "@/components/common/page-header"
import { SectionCard } from "@/components/common/section-card"
import { CompanyMark } from "@/components/common/company-mark"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/data-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PriorityDot } from "@/components/common/priority-dot"
import { IconButton } from "@/components/common/icon-button"
import { StatusMenu } from "@/components/applications/status-badge"
import { ActivityTimeline } from "@/components/applications/activity-timeline"
import { AddActivityDialog } from "@/components/applications/add-activity-dialog"
import { FollowUpDialog } from "@/components/applications/follow-up-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useApplication,
  useApplicationMutations,
} from "@/hooks/use-workspace-data"
import { useContacts } from "@/hooks/use-contacts"
import { useActivities } from "@/hooks/use-activities"
import { useUIStore } from "@/stores/use-ui-store"
import { resumeFileUrl } from "@/services/resumes"
import {
  formatDate,
  formatDueLabel,
  formatSalary,
  formatShortDate,
  getInitials,
  hostnameFromUrl,
  isOverdue,
  normalizeSource,
  parseDateValue,
} from "@/lib/format"
import { cn } from "@/lib/utils"

export function ApplicationDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { application, applications, isLoading, isError, refetch } =
    useApplication(id)
  const mutations = useApplicationMutations()
  const { contacts } = useContacts()
  const activitiesQuery = useActivities({
    applicationId: id,
    enabled: Boolean(id),
  })
  const openApplicationForm = useUIStore((state) => state.openApplicationForm)
  const [activityOpen, setActivityOpen] = useState(false)
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const applicationActivities = activitiesQuery.data ?? []

  if (isError) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Application"
          backTo="/applications"
          backLabel="Applications"
        />
        <ErrorState onRetry={refetch} />
      </div>
    )
  }

  if (isLoading) return <DetailsSkeleton />

  if (!application) {
    return (
      <div className="page-enter space-y-4">
        <PageHeader
          title="Application not found"
          description="It may have been removed from this browser, or the link is out of date."
          backTo="/applications"
          backLabel="Applications"
        />
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={BriefcaseBusiness}
            title="Nothing to show here"
            description="Open the applications list to find the role you're looking for."
            action={
              <Button nativeButton={false} render={<Link to="/applications" />}>
                Back to applications
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const company = application.company
  const contactList = contacts.filter(
    (contact) => contact.companyId === application.companyId
  )
  const companyApplications = applications.filter(
    (item) => item.companyId === application.companyId
  )
  const followUpDate = parseDateValue(application.followUpAt)
  const postingUrl = application.jobUrl
    ? application.jobUrl.startsWith("http")
      ? application.jobUrl
      : `https://${application.jobUrl}`
    : null

  return (
    <div className="page-enter space-y-4">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All applications
      </Link>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <CompanyMark name={company?.name ?? "?"} size="lg" />
          <div className="min-w-0">
            <h1 className="font-heading text-[1.9rem] leading-[1.1] font-normal tracking-[-0.025em] text-balance sm:text-[2.25rem]">
              {application.role}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              {company ? (
                <Link
                  to={`/companies/${company.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {company.name}
                </Link>
              ) : (
                <span>Unknown company</span>
              )}
              <span className="h-3 w-px bg-border" />
              <span>{application.jobType}</span>
              <span className="h-3 w-px bg-border" />
              <span>{company?.location || "Location not set"}</span>
              {application.workMode && (
                <>
                  <span className="h-3 w-px bg-border" />
                  <span>{application.workMode}</span>
                </>
              )}
              {application.resume && (
                <>
                  <span className="h-3 w-px bg-border" />
                  <a
                    href={resumeFileUrl(application.resume.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
                    title={`Resume used: ${application.resume.fileName}`}
                  >
                    <FileText className="size-3.5" />
                    {application.resume.label}
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <StatusMenu
            value={application.status}
            onChange={(status) =>
              mutations.changeStatus.mutate({ application, status })
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              openApplicationForm({ applicationId: application.id })
            }
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>
          {postingUrl && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={postingUrl} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink className="size-3.5" />
              Posting
            </Button>
          )}
          <IconButton
            label="Delete application"
            onClick={() => setDeleteOpen(true)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        <Metric label="Applied" value={formatDate(application.appliedAt)} />
        <Metric
          label="Next follow-up"
          value={
            followUpDate
              ? `${formatShortDate(followUpDate)}, ${formatDueLabel(
                  followUpDate
                )}`
              : "Not scheduled"
          }
          tone={followUpDate && isOverdue(followUpDate) ? "warning" : undefined}
        />
        <Metric
          label="Compensation"
          value={formatSalary(
            application.salary,
            application.currency,
            application.jobType
          )}
        />
        <Metric label="Source" value={normalizeSource(application.source)} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <div className="space-y-4">
          <SectionCard
            title="Notes"
            action={
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() =>
                  openApplicationForm({ applicationId: application.id })
                }
              >
                <Pencil className="size-3.5" />
                Edit
              </Button>
            }
          >
            {application.notes ? (
              <p className="text-[13px] leading-6 whitespace-pre-wrap text-foreground/85">
                {application.notes}
              </p>
            ) : (
              <EmptyState
                compact
                icon={NotebookPen}
                title="No notes yet"
                description="Add the job description, a referral name, or what to prepare before the next call."
              />
            )}
          </SectionCard>

          <SectionCard
            title="People"
            description={
              contactList.length > 0
                ? `${contactList.length} contact${
                    contactList.length === 1 ? "" : "s"
                  } at ${company?.name ?? "this company"}`
                : "Recruiters and hiring managers"
            }
            action={
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                nativeButton={false}
                render={
                  <Link
                    to={`/contacts?company=${application.companyId}&new=1`}
                  />
                }
              >
                <Plus className="size-3.5" />
                Add contact
              </Button>
            }
            noPadding
          >
            {contactList.length === 0 ? (
              <EmptyState
                compact
                icon={BriefcaseBusiness}
                title="No contacts yet"
                description="Add a recruiter or hiring manager so you know who to follow up with."
                className="px-4"
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={
                      <Link
                        to={`/contacts?company=${application.companyId}&new=1`}
                      />
                    }
                  >
                    Add a contact
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {contactList.map((contact) => (
                  <div key={contact.id} className="px-4 py-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 text-[10px] font-medium">
                        {getInitials(contact.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                          <p className="text-[13px] font-medium">
                            {contact.name}
                          </p>
                          <div className="flex items-center gap-1">
                            {contact.email && (
                              <IconButton
                                label={`Email ${contact.name}`}
                                onClick={() =>
                                  window.location.assign(
                                    `mailto:${contact.email}`
                                  )
                                }
                              >
                                <Mail className="size-3.5" />
                              </IconButton>
                            )}
                            {contact.linkedinUrl && (
                              <IconButton
                                label={`Open ${contact.name} on LinkedIn`}
                                onClick={() =>
                                  window.open(
                                    contact.linkedinUrl ?? undefined,
                                    "_blank",
                                    "noopener,noreferrer"
                                  )
                                }
                              >
                                <LinkedInIcon className="size-3.5" />
                              </IconButton>
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {contact.designation || "Contact"}
                        </p>
                        {contact.email && (
                          <a
                            href={`mailto:${contact.email}`}
                            className="mt-1 block truncate text-[11px] text-primary hover:underline"
                          >
                            {contact.email}
                          </a>
                        )}
                        {contact.notes && (
                          <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">
                            {contact.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Activity"
            description={
              activitiesQuery.isLoading
                ? "Loading the history for this application"
                : "Every note, email and status change in one history"
            }
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActivityOpen(true)}
              >
                <Plus className="size-3.5" />
                Add activity
              </Button>
            }
          >
            {applicationActivities.length === 0 ? (
              <EmptyState
                compact
                icon={NotebookPen}
                title="No activity logged"
                description="Log a recruiter reply, a call or an interview to keep the story straight."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActivityOpen(true)}
                  >
                    Add the first activity
                  </Button>
                }
              />
            ) : (
              <ActivityTimeline activities={applicationActivities} />
            )}
          </SectionCard>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <SectionCard title="Next follow-up">
            {followUpDate ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-2xl leading-none tracking-[-0.02em]">
                      {formatShortDate(followUpDate)}
                    </p>
                    <p
                      className={cn(
                        "mt-1.5 text-xs",
                        isOverdue(followUpDate)
                          ? "font-medium text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatDueLabel(followUpDate)}. {formatDate(followUpDate)}
                    </p>
                  </div>
                  <PriorityDot
                    priority={application.priority}
                    showLabel
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      mutations.completeFollowUp.mutate(application)
                    }
                    disabled={mutations.completeFollowUp.isPending}
                  >
                    <Check className="size-3.5" />
                    Mark complete
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFollowUpOpen(true)}
                  >
                    Reschedule
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm leading-6 text-muted-foreground">
                  Nothing scheduled. Pick a date to keep this conversation from
                  going quiet.
                </p>
                <Button
                  size="sm"
                  onClick={() => setFollowUpOpen(true)}
                  className="w-full"
                >
                  <Plus className="size-3.5" />
                  Schedule follow-up
                </Button>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Company" noPadding>
            <div className="p-4">
              <div className="flex items-start gap-3">
                <CompanyMark name={company?.name ?? "?"} size="lg" />
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {company?.name ?? "Unknown company"}
                  </p>
                  {company?.industry && (
                    <p className="text-xs text-muted-foreground">
                      {company.industry}
                    </p>
                  )}
                  {company?.website && (
                    <a
                      href={
                        company.website.startsWith("http")
                          ? company.website
                          : `https://${company.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 truncate text-[11px] text-primary hover:underline"
                    >
                      {hostnameFromUrl(company.website)}
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <div>
                  <p className="tnum text-lg leading-none font-medium">
                    {companyApplications.length}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Applications
                  </p>
                </div>
                <div>
                  <p className="tnum text-lg leading-none font-medium">
                    {contactList.length}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Contacts
                  </p>
                </div>
              </div>
              {company && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full"
                  nativeButton={false}
                  render={<Link to={`/companies/${company.id}`} />}
                >
                  View company
                </Button>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Details" noPadding>
            <dl className="divide-y divide-border">
              <InfoRow label="Employment type" value={application.jobType} />
              <InfoRow
                label="Work mode"
                value={application.workMode ?? "Not specified"}
              />
              <InfoRow
                label="Resume"
                value={
                  application.resume ? (
                    <a
                      href={resumeFileUrl(application.resume.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-foreground hover:underline"
                    >
                      <FileText className="size-3.5" />
                      {application.resume.label}
                    </a>
                  ) : (
                    "Not linked"
                  )
                }
              />
              <InfoRow
                label="Compensation"
                value={formatSalary(
                  application.salary,
                  application.currency,
                  application.jobType
                )}
              />
              <InfoRow
                label="Applied on"
                value={formatDate(application.appliedAt)}
              />
              {postingUrl && (
                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-[11px] text-muted-foreground">
                    Job posting
                  </dt>
                  <dd>
                    <a
                      href={postingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      Open
                      <ExternalLink className="size-3" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </SectionCard>
        </aside>
      </div>

      <AddActivityDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        applicationId={application.id}
        companyId={application.companyId}
      />
      <FollowUpDialog
        open={followUpOpen}
        onOpenChange={setFollowUpOpen}
        application={application}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this application?"
        description={`${application.role} at ${
          company?.name ?? "this company"
        } will be deleted along with its follow-ups and activity history.`}
        confirmLabel="Delete application"
        destructive
        pending={mutations.remove.isPending}
        onConfirm={() => {
          void mutations.remove.mutateAsync(application).then(() => {
            setDeleteOpen(false)
            navigate("/applications")
          })
        }}
      />
    </div>
  )
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: "warning"
}) {
  return (
    <div className="bg-card px-4 py-2.5">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-[12px] font-medium",
          tone === "warning" && "text-destructive"
        )}
      >
        {value}
      </p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-right text-[11px] font-medium">{value}</dd>
    </div>
  )
}

function DetailsSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading application"
    >
      <Skeleton className="h-3 w-24" />
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2 bg-card p-3">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border bg-card p-4"
            >
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border bg-card p-4"
            >
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
