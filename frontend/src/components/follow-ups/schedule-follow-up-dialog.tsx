import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"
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
import { Field, SelectField } from "@/components/common/field"
import { useApplicationMutations, useWorkspaceData } from "@/hooks/use-workspace-data"
import { formatDate, todayInput } from "@/lib/format"

const schema = z.object({
  applicationId: z.string().min(1, "Choose an application"),
  followUpAt: z.string().min(1, "Choose a follow-up date"),
})

type FormValues = z.infer<typeof schema>

export function ScheduleFollowUpDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { applications } = useWorkspaceData()
  const { update } = useApplicationMutations()
  const options = useMemo(
    () =>
      applications.filter(
        (application) => application.status !== "rejected"
      ),
    [applications]
  )
  const defaultApplicationId =
    options.length === 1 ? options[0]!.id : ""
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { applicationId: "", followUpAt: todayInput() },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      applicationId: defaultApplicationId,
      followUpAt: todayInput(),
    })
  }, [open, form, defaultApplicationId])

  async function onSubmit(values: FormValues) {
    const application = applications.find(
      (item) => item.id === values.applicationId
    )
    if (!application) return
    try {
      await update.mutateAsync({
        id: application.id,
        input: { followUpAt: values.followUpAt },
        activity: {
          type: "follow_up",
          title: `Follow-up scheduled for ${formatDate(values.followUpAt)}`,
          description: `${application.role} at ${
            application.company?.name ?? "the company"
          }.`,
        },
      })
      toast.success("Follow-up scheduled", {
        description: `${
          application.company?.name ?? "Company"
        } on ${formatDate(values.followUpAt)}.`,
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">Schedule follow-up</DialogTitle>
          <DialogDescription>
            Pick an application and the date you want to nudge the company
            again.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Field
            label="Application"
            htmlFor="follow-up-application"
            error={form.formState.errors.applicationId?.message}
            required
          >
            <SelectField
              id="follow-up-application"
              {...form.register("applicationId")}
              invalid={Boolean(form.formState.errors.applicationId)}
            >
              <option value="">Select an application</option>
              {options.map((application) => (
                <option key={application.id} value={application.id}>
                  {application.company?.name ?? "Unknown company"} —{" "}
                  {application.role}
                </option>
              ))}
            </SelectField>
          </Field>
          <Field
            label="Follow-up date"
            htmlFor="schedule-follow-up-date"
            error={form.formState.errors.followUpAt?.message}
            required
          >
            <Input
              id="schedule-follow-up-date"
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
            <Button
              type="submit"
              disabled={update.isPending || options.length === 0}
            >
              {update.isPending && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              Schedule
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
