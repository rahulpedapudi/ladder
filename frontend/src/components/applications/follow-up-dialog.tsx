import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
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
import { Field } from "@/components/common/field"
import { useApplicationMutations } from "@/hooks/use-workspace-data"
import { formatDate, todayInput, toDateInput } from "@/lib/format"
import type { ApplicationView } from "@/types"

const schema = z.object({
  followUpAt: z.string().min(1, "Choose a follow-up date"),
})

type FormValues = z.infer<typeof schema>

export function FollowUpDialog({
  open,
  onOpenChange,
  application,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  application: ApplicationView
}) {
  const { update } = useApplicationMutations()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { followUpAt: todayInput() },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      followUpAt: toDateInput(application.followUpAt) || todayInput(),
    })
  }, [open, application, form])

  async function onSubmit(values: FormValues) {
    const dateLabel = formatDate(values.followUpAt)
    try {
      await update.mutateAsync({
        id: application.id,
        input: { followUpAt: values.followUpAt },
        activity: {
          type: "follow_up",
          title: `Follow-up scheduled for ${dateLabel}`,
          description: `${application.role} at ${
            application.company?.name ?? "the company"
          }.`,
        },
      })
      toast.success("Follow-up scheduled", {
        description: `${dateLabel} for ${application.role}.`,
      })
      onOpenChange(false)
    } catch (error) {
      toast.error("Couldn't schedule follow-up", {
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {toDateInput(application.followUpAt)
              ? "Reschedule follow-up"
              : "Schedule follow-up"}
          </DialogTitle>
          <DialogDescription>
            Pick the next date you want to nudge{" "}
            {application.company?.name ?? "this company"} about the role.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Field
            label="Follow-up date"
            htmlFor="follow-up-date"
            error={form.formState.errors.followUpAt?.message}
            required
          >
            <Input
              id="follow-up-date"
              type="date"
              {...form.register("followUpAt")}
              aria-invalid={Boolean(form.formState.errors.followUpAt)}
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
            <Button type="submit" disabled={update.isPending}>
              {update.isPending && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              Save date
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
