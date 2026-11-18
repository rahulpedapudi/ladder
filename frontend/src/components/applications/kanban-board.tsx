import { useState } from "react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { CalendarClock, GripVertical, MapPin } from "lucide-react"
import { Link } from "react-router-dom"
import { CompanyMark } from "@/components/common/company-mark"
import { PriorityDot } from "@/components/common/priority-dot"
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/constants"
import {
  daysFromToday,
  formatShortDate,
  parseDateValue,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ApplicationStatus, ApplicationView } from "@/types"
import { ApplicationRowMenu } from "./application-row-menu"
import { stageStyle } from "./status-badge"

type KanbanBoardProps = {
  applications: ApplicationView[]
  onEdit: (application: ApplicationView) => void
  onDelete: (application: ApplicationView) => void
  onStatusChange: (
    application: ApplicationView,
    status: ApplicationStatus
  ) => void
}

function FollowUpMeta({ application }: { application: ApplicationView }) {
  const date = parseDateValue(application.followUpAt)
  if (!date) return null
  const days = daysFromToday(date)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1",
        days < 0
          ? "text-destructive"
          : days === 0
            ? "text-warning"
            : "text-muted-foreground"
      )}
    >
      <CalendarClock className="size-3" />
      {formatShortDate(date)}
    </span>
  )
}

function CardBody({
  application,
  onEdit,
  onDelete,
  dragHandle,
}: {
  application: ApplicationView
  onEdit: () => void
  onDelete: () => void
  dragHandle?: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3 transition-colors group-hover:border-input">
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/applications/${application.id}`}
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <CompanyMark name={application.company?.name ?? "?"} size="sm" />
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] font-medium">
              {application.company?.name ?? "Unknown company"}
            </span>
            <PriorityDot priority={application.priority} />
          </span>
        </Link>
        <div className="flex shrink-0 items-center">
          {dragHandle}
          <ApplicationRowMenu
            application={application}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      </div>
      <Link to={`/applications/${application.id}`} className="mt-2 block">
        <p className="line-clamp-2 text-[12px] leading-[1.4] font-medium">
          {application.role}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-muted-foreground">
          {application.company?.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" />
              {application.company.location}
            </span>
          )}
          <span className="tnum">
            Applied {formatShortDate(application.appliedAt)}
          </span>
          <FollowUpMeta application={application} />
        </div>
      </Link>
    </div>
  )
}

function DraggableCard({
  application,
  onEdit,
  onDelete,
}: {
  application: ApplicationView
  onEdit: () => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: application.id })

  return (
    <div
      ref={setNodeRef}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
      className={cn("group relative touch-none", isDragging && "opacity-35")}
    >
      <CardBody
        application={application}
        onEdit={onEdit}
        onDelete={onDelete}
        dragHandle={
          <button
            type="button"
            {...listeners}
            {...attributes}
            aria-label={`Drag ${application.role} to another stage`}
            className="flex size-6 cursor-grab items-center justify-center rounded-sm text-muted-foreground/50 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing sm:opacity-0 sm:group-hover:opacity-100"
          >
            <GripVertical className="size-3.5" />
          </button>
        }
      />
    </div>
  )
}

function KanbanColumn({
  status,
  applications,
  onEdit,
  onDelete,
}: {
  status: ApplicationStatus
  applications: ApplicationView[]
  onEdit: (application: ApplicationView) => void
  onDelete: (application: ApplicationView) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${status}` })

  return (
    <section
      className={cn(
        "flex w-[274px] shrink-0 flex-col rounded-xl border border-border bg-card/50",
        isOver && "border-primary/50 bg-primary/[0.035]"
      )}
    >
      <header
        className="flex items-center gap-2 border-b border-border px-3 py-2.5"
        style={stageStyle(status)}
      >
        <span className="stage-dot size-2 rounded-full" />
        <h2 className="text-[12px] font-medium">{STATUS_LABELS[status]}</h2>
        <span className="tnum ml-auto text-[11px] text-muted-foreground">
          {applications.length}
        </span>
      </header>
      <div
        ref={setNodeRef}
        className="flex min-h-[160px] flex-1 flex-col gap-2 p-2"
      >
        {applications.map((application) => (
          <DraggableCard
            key={application.id}
            application={application}
            onEdit={() => onEdit(application)}
            onDelete={() => onDelete(application)}
          />
        ))}
        {applications.length === 0 && (
          <div
            className={cn(
              "flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-3 py-6 text-center text-[11px] text-muted-foreground",
              isOver && "border-primary/40 text-primary"
            )}
          >
            {isOver ? "Drop here" : "No applications"}
          </div>
        )}
      </div>
    </section>
  )
}

export function KanbanBoard({
  applications,
  onEdit,
  onDelete,
  onStatusChange,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  )

  const activeApplication = applications.find(
    (application) => application.id === activeId
  )

  const byStatus = (status: ApplicationStatus) =>
    applications.filter((application) => application.status === status)

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    if (!over) return
    const overId = String(over.id)
    let nextStatus: ApplicationStatus | undefined
    if (overId.startsWith("column-")) {
      nextStatus = overId.replace("column-", "") as ApplicationStatus
    } else {
      nextStatus = applications.find((item) => item.id === overId)?.status as
        | ApplicationStatus
        | undefined
    }
    const application = applications.find(
      (item) => item.id === String(active.id)
    )
    if (!application || !nextStatus || application.status === nextStatus) return
    onStatusChange(application, nextStatus)
  }

  return (
    <div>
      <p className="mb-2 text-[11px] text-muted-foreground">
        Drag a card, or use its drag handle with the keyboard, to move it
        between stages.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="scrollbar-subtle flex gap-3 overflow-x-auto pb-3">
          {APPLICATION_STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              applications={byStatus(status)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
        <DragOverlay>
          {activeApplication ? (
            <div className="w-[258px] rotate-[1.5deg] opacity-95 drop-shadow-md">
              <CardBody
                application={activeApplication}
                onEdit={() => undefined}
                onDelete={() => undefined}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
