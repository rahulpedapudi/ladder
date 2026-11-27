import { useMemo, useRef, useState } from "react"
import {
  ExternalLink,
  FileText,
  MoreHorizontal,
  Pencil,
  Plus,
  X,
} from "lucide-react"
import { PageHeader } from "@/components/common/page-header"
import { SearchInput } from "@/components/common/search-input"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState, TableSkeleton } from "@/components/common/data-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useResumesQuery, useResumeMutations } from "@/hooks/use-resumes"
import { resumeFileUrl } from "@/services/resumes"
import { ResumePdfDialog } from "@/components/resumes/resume-pdf-dialog"
import { formatDate, formatBytes, formatNumber, pluralize } from "@/lib/format"
import type { Resume } from "@/types"

type UploadDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ResumeUploadDialog({ open, onOpenChange }: UploadDialogProps) {
  const upload = useResumeMutations().upload
  const [file, setFile] = useState<File | null>(null)
  const [label, setLabel] = useState("")
  const [notes, setNotes] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function reset() {
    setFile(null)
    setLabel("")
    setNotes("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function close() {
    onOpenChange(false)
    reset()
  }

  function submit() {
    if (!file || upload.isPending) return
    upload.mutate(
      { file, label: label.trim() || undefined },
      { onSuccess: () => close() }
    )
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : close())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add resume version</DialogTitle>
          <DialogDescription>
            Upload a PDF (max 10 MB). Each version gets its own entry so you
            can track exactly which one went where.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label
              htmlFor="resume-file"
              className="mb-1.5 block text-[13px] font-medium"
            >
              PDF file
            </label>
            <input
              ref={fileInputRef}
              id="resume-file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null)
              }}
              className="block w-full text-[13px] text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-[13px] file:font-medium hover:file:bg-muted/80"
            />
            {file && (
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {file.name} · {formatBytes(file.size)}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="resume-label"
              className="mb-1.5 block text-[13px] font-medium"
            >
              Version label
            </label>
            <Input
              id="resume-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="e.g. Frontend-focused v2"
              maxLength={120}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Defaults to the file name if left empty.
            </p>
          </div>
          <div>
            <label
              htmlFor="resume-notes"
              className="mb-1.5 block text-[13px] font-medium"
            >
              Notes <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="resume-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="What's different in this version?"
              rows={2}
              maxLength={2000}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={upload.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!file || upload.isPending}>
            {upload.isPending ? "Uploading…" : "Upload resume"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type RenameDialogProps = {
  resume: Resume | null
  onOpenChange: (open: boolean) => void
}

function ResumeRenameDialog({ resume, onOpenChange }: RenameDialogProps) {
  const update = useResumeMutations().update
  const [label, setLabel] = useState(resume?.label ?? "")

  // Re-sync the input when a different resume is opened for renaming.
  const [lastId, setLastId] = useState(resume?.id)
  if (resume && resume.id !== lastId) {
    setLastId(resume.id)
    setLabel(resume.label)
  }

  if (!resume) return null

  function submit() {
    if (!resume || !label.trim() || update.isPending) return
    update.mutate(
      { id: resume.id, input: { label: label.trim() } },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename resume version</DialogTitle>
          <DialogDescription>
            The label helps you recognise this version when mapping it to
            applications.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <Input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            maxLength={120}
            autoFocus
          />
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={update.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!label.trim() || update.isPending}>
              {update.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ResumesPage() {
  const resumesQuery = useResumesQuery()
  const resumes = resumesQuery.data ?? []
  const { isLoading, isError, refetch } = resumesQuery
  const { remove } = useResumeMutations()
  const [search, setSearch] = useState("")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [renaming, setRenaming] = useState<Resume | null>(null)
  const [deleting, setDeleting] = useState<Resume | null>(null)
  const [viewing, setViewing] = useState<Resume | null>(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return resumes
    return resumes.filter(
      (resume) =>
        resume.label.toLowerCase().includes(term) ||
        resume.fileName.toLowerCase().includes(term)
    )
  }, [resumes, search])

  const mappedCount = useMemo(
    () => resumes.reduce((sum, resume) => sum + resume.usageCount, 0),
    [resumes]
  )

  return (
    <div className="space-y-4 page-enter">
      <PageHeader
        title="Resumes"
        description={`${pluralize(resumes.length, "version")} uploaded, mapped to ${pluralize(mappedCount, "application")}.`}
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Plus className="size-3.5" />
            Add version
          </Button>
        }
      />

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by label or file name"
            ariaLabel="Search resumes"
            className="w-full sm:w-[280px]"
          />
          {search && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearch("")}
              className="text-muted-foreground"
            >
              <X className="size-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <TableSkeleton rows={4} />
        </div>
      ) : resumes.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={FileText}
            title="No resume versions yet"
            description="Upload the PDFs you send out. Each application can then be linked to the exact version you used."
            action={
              <Button onClick={() => setUploadOpen(true)}>
                <Plus className="size-3.5" />
                Upload your first resume
              </Button>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={FileText}
            title="No resumes match this search"
            description="Try a different label or file name."
            action={
              <Button variant="outline" onClick={() => setSearch("")}>
                <X className="size-3.5" />
                Clear search
              </Button>
            }
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-[11px] font-medium text-muted-foreground">
                  <th className="py-2.5 pr-3 pl-4 font-medium" scope="col">
                    Version
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Uploaded
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Size
                  </th>
                  <th className="py-2.5 pr-3 font-medium" scope="col">
                    Used by
                  </th>
                  <th className="w-10 py-2.5 pr-3" scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((resume) => (
                  <tr
                    key={resume.id}
                    className="group/row border-b border-border text-[12px] transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="py-2.5 pr-3 pl-4">
                      <button
                        type="button"
                        onClick={() => setViewing(resume)}
                        className="flex w-full items-center gap-2.5 text-left"
                        title={`Preview ${resume.label}`}
                      >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground transition-colors group-hover/row:border-foreground/20">
                          <FileText className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block truncate font-medium hover:underline">
                            {resume.label}
                          </span>
                          <span className="block truncate text-[10px] text-muted-foreground">
                            {resume.fileName}
                            {resume.notes ? ` · ${resume.notes}` : ""}
                          </span>
                        </div>
                      </button>
                    </td>
                    <td className="tnum py-2.5 pr-3 text-muted-foreground">
                      {formatDate(resume.createdAt)}
                    </td>
                    <td className="tnum py-2.5 pr-3 text-muted-foreground">
                      {formatBytes(resume.sizeBytes)}
                    </td>
                    <td className="tnum py-2.5 pr-3 text-muted-foreground">
                      {resume.usageCount > 0
                        ? pluralize(resume.usageCount, "application")
                        : "Unused"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Actions for ${resume.label}`}
                            />
                          }
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() => setRenaming(resume)}
                          >
                            <Pencil className="size-3.5" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setViewing(resume)}
                          >
                            <FileText className="size-3.5" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() =>
                              window.open(resumeFileUrl(resume.id), "_blank")
                            }
                          >
                            <ExternalLink className="size-3.5" />
                            Open in new tab
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => setDeleting(resume)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ResumeUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
      <ResumePdfDialog
        resume={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />
      <ResumeRenameDialog
        resume={renaming}
        onOpenChange={(open) => !open && setRenaming(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this resume version?"
        description={
          deleting
            ? `"${deleting.label}" will be removed from storage. ${
                deleting.usageCount > 0
                  ? `${formatNumber(deleting.usageCount)} application${
                      deleting.usageCount === 1 ? "" : "s"
                    } will no longer reference it.`
                  : "No applications reference it."
              }`
            : ""
        }
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onConfirm={() => {
          if (!deleting) return
          remove.mutate(deleting, {
            onSettled: () => setDeleting(null),
          })
        }}
      />
    </div>
  )
}
