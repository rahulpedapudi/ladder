import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarClock,
} from "lucide-react"
import { Link } from "react-router-dom"
import { Checkbox } from "@/components/ui/checkbox"
import { CompanyMark } from "@/components/common/company-mark"
import { PriorityDot } from "@/components/common/priority-dot"
import { StatusMenu } from "./status-badge"
import { ApplicationRowMenu } from "./application-row-menu"
import {
  formatDate,
  formatSalary,
  formatShortDate,
  normalizeStatus,
  parseDateValue,
  daysFromToday,
  statusLabel,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ApplicationStatus, ApplicationView } from "@/types"

export type ApplicationSort = "newest" | "oldest" | "salary-desc" | "salary-asc"

type CommonProps = {
  applications: ApplicationView[]
  selectedIds: Set<string>
  onToggleSelected: (id: string) => void
  onEdit: (application: ApplicationView) => void
  onDelete: (application: ApplicationView) => void
  onStatusChange: (application: ApplicationView, status: ApplicationStatus) => void
  sort: ApplicationSort
  onSortChange: (sort: ApplicationSort) => void
}

function FollowUpCell({ application }: { application: ApplicationView }) {
  const date = parseDateValue(application.followUpAt)
  if (!date) {
    return <span className="text-xs text-muted-foreground">—</span>
  }
  const days = daysFromToday(date)
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <PriorityDot priority={application.priority} />
      <span
        className={cn(
          "tnum",
          days < 0
            ? "text-destructive"
            : days === 0
              ? "text-warning"
              : "text-muted-foreground"
        )}
        title={formatDate(date)}
      >
        {formatShortDate(date)}
      </span>
    </span>
  )
}

function SortIcon({
  active,
  direction,
}: {
  active: boolean
  direction: "asc" | "desc"
}) {
  if (!active) return <ArrowUpDown className="size-3 opacity-40" />
  return direction === "asc" ? (
    <ArrowUp className="size-3" />
  ) : (
    <ArrowDown className="size-3" />
  )
}

export function ApplicationsTable({
  applications,
  selectedIds,
  onToggleSelected,
  onToggleAll,
  allSelected,
  someSelected,
  onEdit,
  onDelete,
  onStatusChange,
  sort,
  onSortChange,
}: CommonProps & {
  onToggleAll: (checked: boolean) => void
  allSelected: boolean
  someSelected: boolean
}) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-muted/30 text-[11px] font-medium text-muted-foreground">
            <th className="w-9 py-2.5 pl-3" scope="col">
              <Checkbox
                aria-label="Select all applications on this page"
                checked={allSelected}
                indeterminate={someSelected && !allSelected}
                onCheckedChange={(checked) => onToggleAll(Boolean(checked))}
              />
            </th>
            <th className="py-2.5 pr-3 pl-2 font-medium" scope="col">
              Company
            </th>
            <th className="py-2.5 pr-3 font-medium" scope="col">
              Position
            </th>
            <th className="hidden py-2.5 pr-3 font-medium lg:table-cell" scope="col">
              Type
            </th>
            <th className="hidden py-2.5 pr-3 font-medium xl:table-cell" scope="col">
              Location
            </th>
            <th
              className="hidden py-2.5 pr-3 font-medium xl:table-cell"
              scope="col"
              aria-sort={
                sort === "salary-asc"
                  ? "ascending"
                  : sort === "salary-desc"
                    ? "descending"
                    : "none"
              }
            >
              <button
                type="button"
                onClick={() =>
                  onSortChange(
                    sort === "salary-desc" ? "salary-asc" : "salary-desc"
                  )
                }
                className="inline-flex items-center gap-1 rounded-sm transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Salary
                <SortIcon
                  active={sort.startsWith("salary")}
                  direction={sort === "salary-asc" ? "asc" : "desc"}
                />
              </button>
            </th>
            <th
              className="py-2.5 pr-3 font-medium"
              scope="col"
              aria-sort={
                sort === "oldest"
                  ? "ascending"
                  : sort === "newest"
                    ? "descending"
                    : "none"
              }
            >
              <button
                type="button"
                onClick={() =>
                  onSortChange(sort === "newest" ? "oldest" : "newest")
                }
                className="inline-flex items-center gap-1 rounded-sm transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Applied
                <SortIcon
                  active={sort === "newest" || sort === "oldest"}
                  direction={sort === "oldest" ? "asc" : "desc"}
                />
              </button>
            </th>
            <th className="py-2.5 pr-3 font-medium" scope="col">
              Status
            </th>
            <th className="hidden py-2.5 pr-3 font-medium lg:table-cell" scope="col">
              Follow-up
            </th>
            <th className="w-10 py-2.5 pr-3" scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr
              key={application.id}
              className="group border-b border-border text-[12px] transition-colors last:border-0 hover:bg-muted/30"
            >
              <td className="py-2.5 pl-3 align-middle">
                <Checkbox
                  aria-label={`Select ${application.role}`}
                  checked={selectedIds.has(application.id)}
                  onCheckedChange={() => onToggleSelected(application.id)}
                />
              </td>
              <td className="py-2.5 pr-3 pl-2 align-middle">
                <Link
                  to={`/companies/${application.companyId}`}
                  className="flex min-w-0 items-center gap-2 font-medium hover:underline"
                >
                  <CompanyMark
                    name={application.company?.name ?? "?"}
                    size="md"
                  />
                  <span className="truncate">
                    {application.company?.name ?? "Unknown company"}
                  </span>
                </Link>
              </td>
              <td className="max-w-[230px] py-2.5 pr-3 align-middle">
                <Link
                  to={`/applications/${application.id}`}
                  className="block truncate font-medium hover:underline"
                  title={application.role}
                >
                  {application.role}
                </Link>
                <span className="block truncate text-[10px] text-muted-foreground">
                  {application.source || "Source not set"}
                </span>
              </td>
              <td className="hidden py-2.5 pr-3 align-middle text-muted-foreground lg:table-cell">
                {application.jobType}
              </td>
              <td className="hidden max-w-[150px] py-2.5 pr-3 align-middle xl:table-cell">
                <span className="block truncate text-muted-foreground">
                  {application.company?.location || "—"}
                </span>
              </td>
              <td className="tnum hidden py-2.5 pr-3 align-middle xl:table-cell">
                {formatSalary(
                  application.salary,
                  application.currency,
                  application.jobType
                )}
              </td>
              <td className="tnum py-2.5 pr-3 align-middle text-muted-foreground">
                {formatShortDate(application.appliedAt)}
              </td>
              <td className="py-2.5 pr-3 align-middle">
                <StatusMenu
                  value={application.status}
                  onChange={(status) => onStatusChange(application, status)}
                />
              </td>
              <td className="hidden py-2.5 pr-3 align-middle lg:table-cell">
                <FollowUpCell application={application} />
              </td>
              <td className="py-2.5 pr-3 align-middle">
                <ApplicationRowMenu
                  application={application}
                  onEdit={() => onEdit(application)}
                  onDelete={() => onDelete(application)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ApplicationCardList({
  applications,
  selectedIds,
  onToggleSelected,
  onEdit,
  onDelete,
  onStatusChange,
}: Omit<
  CommonProps,
  "onToggleAll" | "allSelected" | "someSelected" | "sort" | "onSortChange"
>) {
  return (
    <div className="divide-y divide-border md:hidden">
      {applications.map((application) => {
        const followUp = parseDateValue(application.followUpAt)
        return (
          <div key={application.id} className="px-4 py-3.5">
            <div className="flex items-start gap-3">
              <Checkbox
                aria-label={`Select ${application.role}`}
                checked={selectedIds.has(application.id)}
                onCheckedChange={() => onToggleSelected(application.id)}
                className="mt-1"
              />
              <Link
                to={`/applications/${application.id}`}
                className="flex min-w-0 flex-1 items-start gap-2.5"
              >
                <CompanyMark
                  name={application.company?.name ?? "?"}
                  size="md"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-medium">
                      {application.company?.name ?? "Unknown company"}
                    </span>
                    <PriorityDot priority={application.priority} />
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {application.role}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
                    <span>{application.jobType}</span>
                    {application.company?.location && (
                      <span>{application.company.location}</span>
                    )}
                    <span className="tnum">
                      Applied {formatShortDate(application.appliedAt)}
                    </span>
                    {followUp && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="size-3" />
                        {formatShortDate(followUp)}
                      </span>
                    )}
                  </span>
                  <span className="mt-2 inline-flex">
                    <StatusMenu
                      value={application.status}
                      onChange={(status) =>
                        onStatusChange(application, status)
                      }
                      className="h-6"
                    />
                  </span>
                </span>
              </Link>
              <ApplicationRowMenu
                application={application}
                onEdit={() => onEdit(application)}
                onDelete={() => onDelete(application)}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function applicationStatusLabel(application: ApplicationView) {
  return statusLabel(normalizeStatus(application.status))
}
