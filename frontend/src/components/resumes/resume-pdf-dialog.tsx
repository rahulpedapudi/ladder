import { useState } from "react"
import { Download, ExternalLink, FileText, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { resumeFileUrl } from "@/services/resumes"
import { formatBytes } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Resume } from "@/types"

type ResumePdfDialogProps = {
  resume: Resume | null
  onOpenChange: (open: boolean) => void
}

/** Inline PDF preview of a resume version, streamed from the API. */
export function ResumePdfDialog({
  resume,
  onOpenChange,
}: ResumePdfDialogProps) {
  const [loaded, setLoaded] = useState(false)

  // Keyed by resume id so switching versions resets the loading state.
  if (!resume) return null
  const fileUrl = resumeFileUrl(resume.id)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-w-9xl flex h-[90vh] w-[97vw] flex-col gap-3 p-3 sm:p-4">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2 pr-6 text-sm">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{resume.label}</span>
            <span className="tnum shrink-0 font-normal text-muted-foreground">
              · {formatBytes(resume.sizeBytes)}
            </span>
          </DialogTitle>
          <DialogDescription className="truncate text-xs">
            {resume.fileName}
          </DialogDescription>
        </DialogHeader>

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-muted/30">
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center gap-2 text-[12px] text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading PDF…
            </div>
          )}
          <iframe
            key={resume.id}
            src={fileUrl}
            title={`Resume preview: ${resume.label}`}
            className={cn("size-full", loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoaded(true)}
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2">
          <p className="truncate text-[11px] text-muted-foreground">
            If the preview is blank, your browser may not render PDFs inline.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={fileUrl} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink className="size-3.5" />
              New tab
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={fileUrl} download={resume.fileName} />}
            >
              <Download className="size-3.5" />
              Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
