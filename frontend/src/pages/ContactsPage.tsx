import { useEffect, useMemo, useRef, useState } from "react"
import {
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { LinkedInIcon } from "@/components/common/linkedin-icon"
import { Link, useSearchParams } from "react-router-dom"
import { PageHeader } from "@/components/common/page-header"
import { SearchInput } from "@/components/common/search-input"
import { FilterSelect } from "@/components/common/filter-select"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { CompanyMark } from "@/components/common/company-mark"
import { ContactFormDialog } from "@/components/contacts/contact-form-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useContacts, useContactMutations } from "@/hooks/use-contacts"
import { toast } from "sonner"
import { formatNumber, getInitials, pluralize } from "@/lib/format"
import type { Contact } from "@/types"

export function ContactsPage() {
  const { contacts, companies } = useContacts()
  const { remove: removeContact } = useContactMutations()
  const [searchParams, setSearchParams] = useSearchParams()
  const queryCompany = searchParams.get("company") ?? ""
  const [search, setSearch] = useState("")
  const [company, setCompany] = useState(queryCompany)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [defaultCompany, setDefaultCompany] = useState(queryCompany)
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null)
  const handledNew = useRef(false)

  useEffect(() => {
    if (
      handledNew.current ||
      searchParams.get("new") !== "1" ||
      companies.length === 0
    ) {
      return
    }
    handledNew.current = true
    setEditing(null)
    setDefaultCompany(queryCompany)
    setFormOpen(true)
    const next = new URLSearchParams(searchParams)
    next.delete("new")
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, companies.length, queryCompany])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return contacts.filter((contact) => {
      if (company && contact.companyId !== company) return false
      if (term) {
        const haystack = `${contact.name} ${contact.designation ?? ""} ${
          contact.company?.name ?? ""
        } ${contact.email ?? ""}`.toLowerCase()
        if (!haystack.includes(term)) return false
      }
      return true
    })
  }, [contacts, search, company])

  const filtersActive = Boolean(search || company)

  function openCreate() {
    setEditing(null)
    setDefaultCompany(company || queryCompany)
    setFormOpen(true)
  }

  function openEdit(contact: Contact) {
    setEditing(contact)
    setFormOpen(true)
  }

  function clearFilters() {
    setSearch("")
    setCompany("")
    if (queryCompany) {
      const next = new URLSearchParams(searchParams)
      next.delete("company")
      setSearchParams(next, { replace: true })
    }
  }

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Contacts"
        description={`${pluralize(
          contacts.length,
          "person",
          "people"
        )} across ${pluralize(
          new Set(contacts.map((contact) => contact.companyId)).size,
          "company",
          "companies"
        )}.`}
        actions={
          <Button onClick={openCreate} disabled={companies.length === 0}>
            <Plus className="size-3.5" />
            Add contact
          </Button>
        }
      />

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search people or companies"
            ariaLabel="Search contacts"
            className="w-full sm:w-[280px]"
          />
          <FilterSelect
            ariaLabel="Filter by company"
            value={company}
            onChange={setCompany}
            placeholder="All companies"
            options={companies.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
            className="w-[180px]"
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

      {contacts.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Users}
            title="No people yet"
            description={
              companies.length === 0
                ? "Add a company first, then connect the recruiter or hiring manager you spoke with."
                : "Add a recruiter or hiring manager so you remember who to follow up with."
            }
            action={
              companies.length === 0 ? (
                <Button nativeButton={false} render={<Link to="/companies" />}>
                  Add a company
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="size-3.5" />
                  Add your first contact
                </Button>
              )
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={Users}
            title="No contacts match these filters"
            description="Try a different company or search term, or clear the filters."
            action={
              <Button variant="outline" onClick={clearFilters}>
                <X className="size-3.5" />
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((contact) => (
            <article
              key={contact.id}
              className="flex flex-col rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-[var(--ink-wash)] font-heading text-xs text-primary">
                  {getInitials(contact.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">
                    {contact.name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {contact.designation || "Contact"}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${contact.name}`}
                      />
                    }
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => openEdit(contact)}>
                      <Pencil className="size-3.5" />
                      Edit contact
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setDeleteTarget(contact)}
                    >
                      <Trash2 className="size-3.5" />
                      Delete contact
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {contact.company && (
                <Link
                  to={`/companies/${contact.company.id}`}
                  className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-muted/30 px-1.5 py-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <CompanyMark name={contact.company.name} size="sm" />
                  {contact.company.name}
                </Link>
              )}

              {contact.notes && (
                <p className="mt-3 line-clamp-3 text-[11px] leading-5 text-muted-foreground">
                  {contact.notes}
                </p>
              )}

              <div className="mt-auto flex items-center gap-3 border-t border-border pt-3 text-[11px]">
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Mail className="size-3.5 shrink-0" />
                    <span className="truncate">{contact.email}</span>
                  </a>
                ) : (
                  <span className="text-muted-foreground">No email</span>
                )}
                {contact.linkedinUrl && (
                  <a
                    href={contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${contact.name} on LinkedIn`}
                    className="ml-auto text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <LinkedInIcon className="size-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ContactFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditing(null)
        }}
        contact={editing}
        defaultCompanyId={defaultCompany}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete this contact?"
        description={
          deleteTarget
            ? `${deleteTarget.name} will be permanently removed from your contacts.`
            : ""
        }
        confirmLabel="Delete contact"
        destructive
        pending={removeContact.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await removeContact.mutateAsync(deleteTarget.id)
            toast.success("Contact deleted", {
              description: deleteTarget.name,
            })
            setDeleteTarget(null)
          } catch (error) {
            toast.error("Couldn't delete contact", {
              description:
                error instanceof Error ? error.message : "Something went wrong.",
            })
          }
        }}
      />
    </div>
  )
}
