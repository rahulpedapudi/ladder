import { useMemo, useState } from "react"
import {
  Building2,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Plus,
  X,
} from "lucide-react"
import { Link } from "react-router-dom"
import { PageHeader } from "@/components/common/page-header"
import { SearchInput } from "@/components/common/search-input"
import { FilterSelect } from "@/components/common/filter-select"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState, TableSkeleton } from "@/components/common/data-state"
import { CompanyMark } from "@/components/common/company-mark"
import { CompanyFormDialog } from "@/components/companies/company-form-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useWorkspaceData } from "@/hooks/use-workspace-data"
import { useWorkspaceStore } from "@/stores/use-workspace-store"
import { formatNumber, hostnameFromUrl, pluralize } from "@/lib/format"
import type { Company } from "@/types"

export function CompaniesPage() {
  const workspace = useWorkspaceData()
  const contacts = useWorkspaceStore((state) => state.contacts)
  const [search, setSearch] = useState("")
  const [industry, setIndustry] = useState("")
  const [location, setLocation] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)

  const applicationCounts = useMemo(() => {
    const counts = new Map<string, number>()
    workspace.applications.forEach((application) => {
      counts.set(
        application.companyId,
        (counts.get(application.companyId) ?? 0) + 1
      )
    })
    return counts
  }, [workspace.applications])

  const contactCounts = useMemo(() => {
    const counts = new Map<string, number>()
    contacts.forEach((contact) => {
      counts.set(
        contact.companyId,
        (counts.get(contact.companyId) ?? 0) + 1
      )
    })
    return counts
  }, [contacts])

  const industries = useMemo(
    () =>
      Array.from(
        new Set(
          workspace.companies
            .map((company) => company.industry)
            .filter((value): value is string => Boolean(value))
        )
      ).sort(),
    [workspace.companies]
  )

  const locations = useMemo(
    () =>
      Array.from(
        new Set(
          workspace.companies
            .map((company) => company.location)
            .filter((value): value is string => Boolean(value))
        )
      ).sort(),
    [workspace.companies]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return workspace.companies
      .filter((company) => {
        if (industry && company.industry !== industry) return false
        if (location && company.location !== location) return false
        if (term) {
          const haystack =
            `${company.name} ${company.industry ?? ""} ${
              company.location ?? ""
            }`.toLowerCase()
          if (!haystack.includes(term)) return false
        }
        return true
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [workspace.companies, search, industry, location])

  const filtersActive = Boolean(search || industry || location)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(company: Company) {
    setEditing(company)
    setFormOpen(true)
  }

  function clearFilters() {
    setSearch("")
    setIndustry("")
    setLocation("")
  }

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Companies"
        description={`${pluralize(
          workspace.companies.length,
          "company",
          "companies"
        )} you're interested in or have applied to.`}
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-3.5" />
            Add company
          </Button>
        }
      />

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search companies"
            ariaLabel="Search companies"
            className="w-full sm:w-[260px]"
          />
          <FilterSelect
            ariaLabel="Filter by industry"
            value={industry}
            onChange={setIndustry}
            placeholder="All industries"
            options={industries.map((value) => ({ value, label: value }))}
            className="w-[150px]"
          />
          <FilterSelect
            ariaLabel="Filter by location"
            value={location}
            onChange={setLocation}
            placeholder="All locations"
            options={locations.map((value) => ({ value, label: value }))}
            className="w-[145px]"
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

      {workspace.isError ? (
        <ErrorState onRetry={workspace.refetch} />
      ) : workspace.isLoading ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <TableSkeleton rows={6} />
        </div>
      ) : workspace.companies.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Building2}
            title="No companies tracked"
            description="Add a company before or after you apply. Applications and contacts will connect to it."
            action={
              <Button onClick={openCreate}>
                <Plus className="size-3.5" />
                Add your first company
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Building2}
            title="No companies match these filters"
            description="Try another industry or location, or clear the filters to see everyone."
            action={
              <Button variant="outline" onClick={clearFilters}>
                <X className="size-3.5" />
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-[11px] font-medium text-muted-foreground">
                  <th className="py-2.5 pr-3 pl-4 font-medium" scope="col">
                    Company
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Industry
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Location
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Applications
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Contacts
                  </th>
                  <th className="w-10 py-2.5 pr-3" scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((company) => (
                  <tr
                    key={company.id}
                    className="border-b border-border text-[12px] transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="py-2.5 pr-3 pl-4">
                      <Link
                        to={`/companies/${company.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <CompanyMark name={company.name} size="md" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium hover:underline">
                            {company.name}
                          </span>
                          {company.website && (
                            <span className="block truncate text-[10px] text-muted-foreground">
                              {hostnameFromUrl(company.website)}
                            </span>
                          )}
                        </span>
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {company.industry || "—"}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {company.location || "—"}
                    </td>
                    <td className="tnum py-2.5 pr-3">
                      {applicationCounts.get(company.id) ?? 0}
                    </td>
                    <td className="tnum py-2.5 pr-3">
                      {contactCounts.get(company.id) ?? 0}
                    </td>
                    <td className="py-2.5 pr-3">
                      <CompanyActions
                        company={company}
                        onEdit={() => openEdit(company)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {filtered.map((company) => (
              <div key={company.id} className="flex items-start gap-3 px-4 py-3">
                <Link
                  to={`/companies/${company.id}`}
                  className="flex min-w-0 flex-1 items-start gap-2.5"
                >
                  <CompanyMark name={company.name} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {company.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {[company.industry, company.location]
                        .filter(Boolean)
                        .join(", ") || "No details yet"}
                    </span>
                    <span className="mt-1 block text-[10px] text-muted-foreground">
                      {applicationCounts.get(company.id) ?? 0} application
                      {(applicationCounts.get(company.id) ?? 0) === 1
                        ? ""
                        : "s"}
                      {" · "}
                      {contactCounts.get(company.id) ?? 0} contact
                      {(contactCounts.get(company.id) ?? 0) === 1 ? "" : "s"}
                    </span>
                  </span>
                </Link>
                <CompanyActions
                  company={company}
                  onEdit={() => openEdit(company)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <CompanyFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        company={editing}
      />
    </div>
  )
}

function CompanyActions({
  company,
  onEdit,
}: {
  company: Company
  onEdit: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${company.name}`}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem render={<Link to={`/companies/${company.id}`} />}>
          <ExternalLink className="size-3.5" />
          Open company
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className="size-3.5" />
          Edit company
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
