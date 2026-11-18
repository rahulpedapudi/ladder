import { useMemo, useState } from "react"
import {
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Columns3,
  List,
  Plus,
  X,
} from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { PageHeader } from "@/components/common/page-header"
import { SearchInput } from "@/components/common/search-input"
import { FilterSelect } from "@/components/common/filter-select"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState, TableSkeleton } from "@/components/common/data-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ApplicationsTable, ApplicationCardList, type ApplicationSort } from "@/components/applications/applications-table"
import { KanbanBoard } from "@/components/applications/kanban-board"
import { Button } from "@/components/ui/button"
import {
  useApplicationMutations,
  useWorkspaceData,
} from "@/hooks/use-workspace-data"
import {
  ACTIVE_STATUSES,
  APPLICATION_STATUSES,
  JOB_TYPES,
  PAGE_SIZE,
  STATUS_LABELS,
} from "@/lib/constants"
import {
  formatNumber,
  normalizeStatus,
  parseDateValue,
  pluralize,
} from "@/lib/format"
import { useUIStore } from "@/stores/use-ui-store"
import type {
  ApplicationStatus,
  ApplicationView,
} from "@/types"

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "salary-desc", label: "Salary: high to low" },
  { value: "salary-asc", label: "Salary: low to high" },
]

export function ApplicationsPage() {
  const workspace = useWorkspaceData()
  const viewMode = useUIStore((state) => state.viewMode)
  const setViewMode = useUIStore((state) => state.setViewMode)
  const openApplicationForm = useUIStore(
    (state) => state.openApplicationForm
  )
  const mutations = useApplicationMutations()
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState("")
  const [type, setType] = useState("")
  const [location, setLocation] = useState("")
  const [sort, setSort] = useState<ApplicationSort>("newest")
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<ApplicationView | null>(
    null
  )

  const rawStatus = searchParams.get("status") ?? ""
  const status = (APPLICATION_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as ApplicationStatus)
    : ""

  function resetPaging() {
    setPage(1)
    setSelectedIds(new Set())
  }

  function setStatus(nextStatus: string) {
    resetPaging()
    const params = new URLSearchParams(searchParams)
    if (nextStatus) params.set("status", nextStatus)
    else params.delete("status")
    setSearchParams(params, { replace: true })
  }

  function handleSearch(value: string) {
    resetPaging()
    setSearch(value)
  }

  function handleType(value: string) {
    resetPaging()
    setType(value)
  }

  function handleLocation(value: string) {
    resetPaging()
    setLocation(value)
  }

  function handleSort(value: ApplicationSort) {
    resetPaging()
    setSort(value)
  }

  function handleViewMode(mode: typeof viewMode) {
    resetPaging()
    setViewMode(mode)
  }

  const activeCount = workspace.applications.filter((application) =>
    ACTIVE_STATUSES.includes(application.status as ApplicationStatus)
  ).length

  const locations = useMemo(
    () =>
      Array.from(
        new Set(
          workspace.applications
            .map((application) => application.company?.location)
            .filter((value): value is string => Boolean(value))
        )
      ).sort(),
    [workspace.applications]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return workspace.applications
      .filter((application) => {
        if (status && application.status !== status) return false
        if (type && application.jobType !== type) return false
        if (location && application.company?.location !== location) return false
        if (term) {
          const haystack =
            `${application.role} ${application.company?.name ?? ""}`.toLowerCase()
          if (!haystack.includes(term)) return false
        }
        return true
      })
      .sort((a, b) => {
        if (sort.startsWith("salary")) {
          return sort === "salary-desc"
            ? b.salary - a.salary
            : a.salary - b.salary
        }
        const aDate = parseDateValue(a.appliedAt)?.getTime() ?? 0
        const bDate = parseDateValue(b.appliedAt)?.getTime() ?? 0
        return sort === "newest" ? bDate - aDate : aDate - bDate
      })
  }, [workspace.applications, search, status, type, location, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const paged = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const pageIds = paged.map((application) => application.id)
  const allSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id))
  const someSelected = pageIds.some((id) => selectedIds.has(id))
  const selectedApplications = workspace.applications.filter((application) =>
    selectedIds.has(application.id)
  )

  function toggleSelected(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll(checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current)
      pageIds.forEach((id) => {
        if (checked) next.add(id)
        else next.delete(id)
      })
      return next
    })
  }

  function clearFilters() {
    setSearch("")
    setType("")
    setLocation("")
    setSort("newest")
    setStatus("")
  }

  const filtersActive =
    Boolean(search || status || type || location) || sort !== "newest"

  function handleEdit(application: ApplicationView) {
    openApplicationForm({ applicationId: application.id })
  }

  function handleDelete(application: ApplicationView) {
    setDeleteTarget(application)
  }

  function handleStatusChange(
    application: ApplicationView,
    nextStatus: ApplicationStatus
  ) {
    if (normalizeStatus(application.status) === nextStatus) return
    mutations.changeStatus.mutate({
      application,
      status: nextStatus,
    })
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await mutations.remove.mutateAsync(deleteTarget)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Applications"
        description={
          filtersActive
            ? `${formatNumber(filtered.length)} of ${formatNumber(
                workspace.applications.length
              )} applications ${
                filtered.length === 1 ? "matches" : "match"
              } these filters.`
            : `${pluralize(
                workspace.applications.length,
                "application"
              )} in the pipeline, ${activeCount} active.`
        }
        actions={
          <>
            <div className="flex rounded-lg border border-border bg-card p-0.5">
              <Button
                variant={viewMode === "table" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => handleViewMode("table")}
                aria-pressed={viewMode === "table"}
                aria-label="Table view"
                className="gap-1.5"
              >
                <List className="size-3.5" />
                <span className="hidden sm:inline">Table</span>
              </Button>
              <Button
                variant={viewMode === "board" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => handleViewMode("board")}
                aria-pressed={viewMode === "board"}
                aria-label="Board view"
                className="gap-1.5"
              >
                <Columns3 className="size-3.5" />
                <span className="hidden sm:inline">Board</span>
              </Button>
            </div>
            <Button onClick={() => openApplicationForm()}>
              <Plus className="size-3.5" />
              Add application
            </Button>
          </>
        }
      />

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={handleSearch}
            placeholder="Search company or role"
            ariaLabel="Search applications by company or role"
            className="w-full sm:w-[260px]"
          />
          <FilterSelect
            ariaLabel="Filter by status"
            value={status}
            onChange={setStatus}
            placeholder="All statuses"
            options={APPLICATION_STATUSES.map((value) => ({
              value,
              label: STATUS_LABELS[value],
            }))}
            className="w-[138px]"
          />
          <FilterSelect
            ariaLabel="Filter by employment type"
            value={type}
            onChange={handleType}
            placeholder="All types"
            options={JOB_TYPES.map((value) => ({ value, label: value }))}
            className="w-[130px]"
          />
          <FilterSelect
            ariaLabel="Filter by location"
            value={location}
            onChange={handleLocation}
            placeholder="All locations"
            options={locations.map((value) => ({ value, label: value }))}
            className="w-[145px]"
          />
          <FilterSelect
            ariaLabel="Sort applications"
            value={sort}
            onChange={(value) => handleSort(value as ApplicationSort)}
            placeholder="Sort"
            options={SORT_OPTIONS}
            className="w-[160px]"
          />
          {filtersActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              <X className="size-3.5" />
              Clear filters
            </Button>
          )}
          <span className="tnum ml-auto hidden text-[11px] text-muted-foreground lg:inline">
            {formatNumber(filtered.length)} shown
          </span>
        </div>
      </div>

      {selectedApplications.length > 0 && viewMode === "table" && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-primary/20 bg-primary/[0.045] px-3 py-2">
          <span className="text-xs font-medium">
            {selectedApplications.length} selected
          </span>
          <div className="ml-auto flex items-center gap-2">
            <FilterSelect
              ariaLabel="Move selected applications to a status"
              value=""
              onChange={(value) => {
                if (!value) return
                mutations.bulkChangeStatus.mutate({
                  applications: selectedApplications,
                  status: value,
                })
                setSelectedIds(new Set())
              }}
              placeholder="Move to…"
              options={APPLICATION_STATUSES.map((value) => ({
                value,
                label: STATUS_LABELS[value],
              }))}
              className="w-[132px]"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {workspace.isError ? (
        <ErrorState onRetry={workspace.refetch} />
      ) : workspace.isLoading ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <TableSkeleton rows={7} />
        </div>
      ) : workspace.applications.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={BriefcaseBusiness}
            title="Nothing in the pipeline yet"
            description="Add the first role you're chasing and Ladder will keep the status, dates and next step in order."
            action={
              <Button onClick={() => openApplicationForm()}>
                <Plus className="size-3.5" />
                Add your first application
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={BriefcaseBusiness}
            title="No applications match these filters"
            description="Try a different status, type or location, or clear the filters to see the whole pipeline."
            action={
              <Button variant="outline" onClick={clearFilters}>
                <X className="size-3.5" />
                Clear filters
              </Button>
            }
          />
        </div>
      ) : viewMode === "board" ? (
        <KanbanBoard
          applications={filtered}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ApplicationsTable
            applications={paged}
            selectedIds={selectedIds}
            onToggleSelected={toggleSelected}
            onToggleAll={toggleAll}
            allSelected={allSelected}
            someSelected={someSelected}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            sort={sort}
            onSortChange={handleSort}
          />
          <ApplicationCardList
            applications={paged}
            selectedIds={selectedIds}
            onToggleSelected={toggleSelected}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
              <span className="tnum">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  disabled={safePage <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-3.5" />
                  <span className="hidden sm:inline">Previous</span>
                </Button>
                <span className="tnum px-1 text-[11px]">
                  {safePage} / {pageCount}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage(Math.min(pageCount, safePage + 1))
                  }
                  disabled={safePage >= pageCount}
                  aria-label="Next page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete this application?"
        description={
          deleteTarget
            ? `${deleteTarget.role} at ${
                deleteTarget.company?.name ?? "this company"
              } will be hidden from Ladder in this browser. The API does not expose a delete endpoint yet, so the database record stays in place.`
            : ""
        }
        confirmLabel="Delete application"
        destructive
        pending={mutations.remove.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
