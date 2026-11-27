import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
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
import { Field } from "@/components/common/field"
import { SelectField } from "@/components/common/field"
import { ACTIVITY_LABELS } from "@/lib/constants"
import { todayInput } from "@/lib/format"
import { useCreateActivity } from "@/hooks/use-activities"
import type { ActivityType } from "@/types"

const activityTypes: ActivityType[] = [
  "note",
  "email_sent",
  "email_received",
  "call",
  "interview",
  "follow_up",
]

const schema = z.object({
  type: z.enum([
    "applied",
    "email_sent",
    "email_received",
    "call",
    "interview",
    "follow_up",
    "status_change",
    "note",
  ]),
  title: z
    .string()
    .trim()
    .min(1, "Give the activity a short title")
    .max(140, "Keep the title under 140 characters"),
  description: z
    .string()
    .max(2000, "Keep details under 2,000 characters")
    .optional(),
  occurredAt: z.string().min(1, "Choose the date"),
})

type FormValues = z.infer<typeof schema>

export function AddActivityDialog({
  open,
  onOpenChange,
  applicationId,
  companyId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  applicationId: string
  companyId: string
}) {
  const createActivity = useCreateActivity()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "note",
      title: "",
      description: "",
      occurredAt: todayInput(),
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        type: "note",
        title: "",
        description: "",
        occurredAt: todayInput(),
      })
    }
  }, [open, form])

  async function onSubmit(values: FormValues) {
    try {
      await createActivity.mutateAsync({
        applicationId,
        companyId,
        type: values.type,
        title: values.title,
        description: values.description,
        occurredAt: new Date(`${values.occurredAt}T12:00:00`).toISOString(),
      })
      toast.success("Activity added")
      onOpenChange(false)
    } catch (error) {
      toast.error("Couldn't add activity", {
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">Add activity</DialogTitle>
          <DialogDescription>
            Log a note, email, call or interview for this application. The
            entry is saved to your timeline.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <Field label="Activity type" htmlFor="activity-type">
            <SelectField id="activity-type" {...form.register("type")}>
              {activityTypes.map((type) => (
                <option key={type} value={type}>
                  {ACTIVITY_LABELS[type]}
                </option>
              ))}
            </SelectField>
          </Field>
          <Field
            label="Title"
            htmlFor="activity-title"
            error={form.formState.errors.title?.message}
            required
          >
            <Input
              id="activity-title"
              placeholder="e.g. Recruiter asked for availability"
              {...form.register("title")}
              aria-invalid={Boolean(form.formState.errors.title)}
            />
          </Field>
          <Field label="Date" htmlFor="activity-date" required>
            <Input
              id="activity-date"
              type="date"
              {...form.register("occurredAt")}
            />
          </Field>
          <Field
            label="Details"
            htmlFor="activity-description"
            hint="Optional"
            error={form.formState.errors.description?.message}
          >
            <Textarea
              id="activity-description"
              rows={3}
              placeholder="What happened, and what should you do next?"
              {...form.register("description")}
            />
          </Field>
          <DialogFooter className="!mx-0 !mb-0 !rounded-none !border-0 !bg-transparent !p-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createActivity.isPending}>
              {createActivity.isPending ? "Adding…" : "Add activity"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
