import { ExternalLink, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { hostnameFromUrl } from "@/lib/format"
import type { ApplicationView } from "@/types"

type ApplicationRowMenuProps = {
  application: ApplicationView
  onEdit: () => void
  onDelete: () => void
  align?: "start" | "end"
}

export function ApplicationRowMenu({
  application,
  onEdit,
  onDelete,
  align = "end",
}: ApplicationRowMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${application.role}`}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-48">
        <DropdownMenuItem
          render={<Link to={`/applications/${application.id}`} />}
        >
          <ExternalLink className="size-3.5" />
          Open application
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className="size-3.5" />
          Edit application
        </DropdownMenuItem>
        {application.jobUrl && (
          <DropdownMenuItem
            render={
              <a
                href={
                  application.jobUrl.startsWith("http")
                    ? application.jobUrl
                    : `https://${application.jobUrl}`
                }
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <ExternalLink className="size-3.5" />
            <span className="min-w-0 truncate">
              {hostnameFromUrl(application.jobUrl) || "Job posting"}
            </span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 className="size-3.5" />
          Delete application
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
