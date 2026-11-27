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
import { Field, SelectField } from "@/components/common/field"
import { useContactMutations } from "@/hooks/use-contacts"
import { useCompaniesQuery } from "@/hooks/use-workspace-data"
import type { Contact } from "@/types"

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add the contact's name")
    .max(100, "Keep the name under 100 characters"),
  designation: z
    .string()
    .trim()
    .min(1, "Add a role or designation")
    .max(100, "Keep the designation under 100 characters"),
  companyId: z.string().min(1, "Choose a company"),
  email: z
    .string()
    .trim()
    .min(1, "Add an email address")
    .email("Enter a valid email address"),
  linkedinUrl: z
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
  notes: z.string().max(2000, "Keep notes under 2,000 characters").optional(),
})

type FormValues = z.infer<typeof schema>

export function ContactFormDialog({
  open,
  onOpenChange,
  contact,
  defaultCompanyId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  contact?: Contact | null
  defaultCompanyId?: string
}) {
  const companies = useCompaniesQuery().data ?? []
  const { create, update } = useContactMutations()

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      designation: "",
      companyId: "",
      email: "",
      linkedinUrl: "",
      notes: "",
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      name: contact?.name ?? "",
      designation: contact?.designation ?? "",
      companyId: contact?.companyId ?? defaultCompanyId ?? "",
      email: contact?.email ?? "",
      linkedinUrl: contact?.linkedinUrl ?? "",
      notes: contact?.notes ?? "",
    })
  }, [open, contact, defaultCompanyId, form])

  async function onSubmit(values: FormValues) {
    try {
      if (contact) {
        await update.mutateAsync({
          id: contact.id,
          input: {
            ...values,
            linkedinUrl: values.linkedinUrl || undefined,
            notes: values.notes || undefined,
          },
        })
        toast.success("Contact updated", { description: values.name })
      } else {
        await create.mutateAsync({
          ...values,
          linkedinUrl: values.linkedinUrl || undefined,
          notes: values.notes || undefined,
        })
        toast.success("Contact added", {
          description: `${values.name} is now connected to ${
            companies.find((company) => company.id === values.companyId)
              ?.name ?? "the company"
          }.`,
        })
      }
      onOpenChange(false)
    } catch (error) {
      toast.error("Couldn't save contact", {
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      })
    }
  }

  const pending = create.isPending || update.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="text-lg">
            {contact ? "Edit contact" : "Add contact"}
          </DialogTitle>
          <DialogDescription>
            Keep recruiters and hiring managers connected to the company you
            applied through.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 scrollbar-subtle">
            <Field
              label="Name"
              htmlFor="contact-name"
              error={form.formState.errors.name?.message}
              required
            >
              <Input
                id="contact-name"
                placeholder="Ananya Rao"
                {...form.register("name")}
                aria-invalid={Boolean(form.formState.errors.name)}
              />
            </Field>
            <Field
              label="Designation"
              htmlFor="contact-designation"
              error={form.formState.errors.designation?.message}
              required
            >
              <Input
                id="contact-designation"
                placeholder="Technical Recruiter"
                {...form.register("designation")}
                aria-invalid={Boolean(form.formState.errors.designation)}
              />
            </Field>
            <Field
              label="Company"
              htmlFor="contact-company"
              error={form.formState.errors.companyId?.message}
              required
            >
              <SelectField
                id="contact-company"
                {...form.register("companyId")}
                invalid={Boolean(form.formState.errors.companyId)}
              >
                <option value="">Select a company</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </SelectField>
            </Field>
            <Field
              label="Email"
              htmlFor="contact-email"
              error={form.formState.errors.email?.message}
              required
            >
              <Input
                id="contact-email"
                type="email"
                placeholder="ananya@company.com"
                {...form.register("email")}
                aria-invalid={Boolean(form.formState.errors.email)}
              />
            </Field>
            <Field
              label="LinkedIn URL"
              htmlFor="contact-linkedin"
              error={form.formState.errors.linkedinUrl?.message}
              hint="Optional"
            >
              <Input
                id="contact-linkedin"
                placeholder="linkedin.com/in/ananyarao"
                {...form.register("linkedinUrl")}
              />
            </Field>
            <Field
              label="Notes"
              htmlFor="contact-notes"
              hint="Optional"
              error={form.formState.errors.notes?.message}
            >
              <Textarea
                id="contact-notes"
                rows={3}
                placeholder="How you met, what they care about, when to follow up."
                {...form.register("notes")}
              />
            </Field>
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row justify-end gap-2 rounded-none border-t bg-card px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={companies.length === 0 || pending}
            >
              {pending
                ? "Saving…"
                : contact
                  ? "Save changes"
                  : "Add contact"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
