import { useEffect, useState } from "react"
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
import { Field } from "@/components/common/field"
import { useCompanyMutations } from "@/hooks/use-workspace-data"
import type { Company } from "@/types"

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add the company name")
    .max(120, "Keep the name under 120 characters"),
  website: z
    .string()
    .trim()
    .refine(
      (value) =>
        !value ||
        /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value) ||
        /^[\w-]+\.[\w.-]+$/i.test(value),
      "Enter a valid URL"
    )
    .optional(),
  industry: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
})

type FormValues = z.infer<typeof schema>

export function CompanyFormDialog({
  open,
  onOpenChange,
  company,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  company?: Company | null
}) {
  const { create, update } = useCompanyMutations()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", website: "", industry: "", location: "" },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      name: company?.name ?? "",
      website: company?.website ?? "",
      industry: company?.industry ?? "",
      location: company?.location ?? "",
    })
  }, [open, company, form])

  async function onSubmit(values: FormValues) {
    setSubmitError(null)
    try {
      if (company) {
        await update.mutateAsync({
          id: company.id,
          input: {
            name: values.name,
            website: values.website ?? "",
            industry: values.industry ?? "",
            location: values.location ?? "",
          },
        })
        toast.success("Company updated", { description: values.name })
      } else {
        await create.mutateAsync({
          name: values.name,
          website: values.website ?? "",
          industry: values.industry ?? "",
          location: values.location ?? "",
        })
        toast.success("Company added", { description: values.name })
      }
      onOpenChange(false)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong."
      setSubmitError(message)
      toast.error("Couldn't save company", { description: message })
    }
  }

  const pending = create.isPending || update.isPending

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setSubmitError(null)
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {company ? "Edit company" : "Add company"}
          </DialogTitle>
          <DialogDescription>
            Keep the company details current so applications and contacts stay
            connected.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              {submitError}
            </div>
          )}
          <Field
            label="Company name"
            htmlFor="company-name"
            error={form.formState.errors.name?.message}
            required
          >
            <Input
              id="company-name"
              placeholder="e.g. Linear"
              {...form.register("name")}
              aria-invalid={Boolean(form.formState.errors.name)}
            />
          </Field>
          <Field
            label="Website"
            htmlFor="company-website"
            error={form.formState.errors.website?.message}
            hint="Optional"
          >
            <Input
              id="company-website"
              placeholder="linear.app"
              {...form.register("website")}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Industry" htmlFor="company-industry" hint="Optional">
              <Input
                id="company-industry"
                placeholder="Developer tools"
                {...form.register("industry")}
              />
            </Field>
            <Field label="Location" htmlFor="company-location" hint="Optional">
              <Input
                id="company-location"
                placeholder="Bengaluru"
                {...form.register("location")}
              />
            </Field>
          </div>
          <DialogFooter className="!mx-0 !mb-0 !rounded-none !border-0 !bg-transparent !p-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="size-3.5 animate-spin" />}
              {company ? "Save changes" : "Add company"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
