import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Plus } from "lucide-react"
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
import { Field, FormSection, SelectField } from "@/components/common/field"
import { useApplicationMutations, useCompanyMutations, useWorkspaceData } from "@/hooks/use-workspace-data"
import { useResumesQuery } from "@/hooks/use-resumes"
import { useUIStore } from "@/stores/use-ui-store"
import {
  APPLICATION_STATUSES,
  DEFAULT_CURRENCY,
  JOB_TYPES,
  SOURCES,
  STATUS_LABELS,
  WORK_MODES,
} from "@/lib/constants"
import {
  normalizeJobType,
  normalizeSource,
  normalizeStatus,
  todayInput,
  toDateInput,
} from "@/lib/format"
import type { ApplicationInput, ApplicationStatus, JobType } from "@/types"

const NEW_COMPANY = "__new__"

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value) ||
      /^[\w-]+\.[\w.-]+$/i.test(value),
    "Enter a valid URL"
  )

const schema = z
  .object({
    companyId: z.string().min(1, "Choose a company"),
    newCompanyName: z.string().trim().max(120).optional(),
    newCompanyWebsite: optionalUrl.optional(),
    newCompanyIndustry: z.string().trim().max(80).optional(),
    newCompanyLocation: z.string().trim().max(120).optional(),
    role: z
      .string()
      .trim()
      .min(1, "Add the role you're applying for")
      .max(140, "Keep the role under 140 characters"),
    jobUrl: optionalUrl.optional(),
    jobType: z.enum(["Internship", "Full-time", "Contract"]),
    salary: z
      .string()
      .trim()
      .min(1, "Add an amount, or 0 if it isn't listed")
      .refine(
        (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
        "Enter a valid amount"
      ),
    currency: z.string().min(1),
    status: z.enum([
      "saved",
      "applied",
      "screening",
      "interview",
      "offer",
      "rejected",
    ]),
    source: z.string().min(1, "Choose where you found the role"),
    appliedAt: z.string().min(1, "Choose the application date"),
    followUpAt: z.string().optional(),
    workMode: z.string().optional(),
    resumeId: z.string().optional(),
    notes: z.string().max(5000, "Keep notes under 5,000 characters").optional(),
  })
  .superRefine((values, context) => {
    if (values.companyId === NEW_COMPANY && !values.newCompanyName?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["newCompanyName"],
        message: "Add the company name",
      })
    }
    if (
      values.followUpAt &&
      values.appliedAt &&
      values.followUpAt < values.appliedAt
    ) {
      context.addIssue({
        code: "custom",
        path: ["followUpAt"],
        message: "Follow-up can't be before the application date",
      })
    }
  })

type FormValues = z.infer<typeof schema>

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "SGD"]

export function ApplicationFormDialog() {
  const { open, applicationId, defaultCompanyId } = useUIStore(
    (state) => state.applicationForm
  )
  const close = useUIStore((state) => state.closeApplicationForm)
  const { applications, companies, isLoading } = useWorkspaceData()
  const resumesQuery = useResumesQuery()
  const resumes = resumesQuery.data ?? []
  const application = applications.find((item) => item.id === applicationId)
  const { create, update } = useApplicationMutations()
  const companyMutations = useCompanyMutations()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues(),
    mode: "onBlur",
  })

  useEffect(() => {
    if (!open) return
    if (application) {
      form.reset({
        ...emptyValues(),
        companyId: application.companyId,
        role: application.role,
        jobUrl: application.jobUrl ?? "",
        jobType: normalizeJobType(application.jobType) as JobType,
        salary: String(application.salary ?? 0),
        currency: application.currency || DEFAULT_CURRENCY,
        status: normalizeStatus(application.status),
        source: normalizeSource(application.source),
        appliedAt: toDateInput(application.appliedAt) || todayInput(),
        followUpAt: toDateInput(application.followUpAt),
        workMode: application.workMode ?? "",
        resumeId: application.resumeId ?? "",
        notes: application.notes ?? "",
      })
    } else {
      form.reset({
        ...emptyValues(),
        companyId: defaultCompanyId ?? "",
      })
    }
  }, [open, application, defaultCompanyId, form])

  const isEditing = Boolean(applicationId)
  const usingNewCompany =
    useWatch({ control: form.control, name: "companyId" }) === NEW_COMPANY
  const pending =
    create.isPending || update.isPending || companyMutations.create.isPending

  async function onValid(values: FormValues, asDraft: boolean) {
    setSubmitError(null)
    try {
      let companyId = values.companyId

      if (values.companyId === NEW_COMPANY) {
        const createdCompanyId = await companyMutations.create.mutateAsync({
          name: values.newCompanyName!.trim(),
          website: values.newCompanyWebsite?.trim() ?? "",
          industry: values.newCompanyIndustry?.trim() ?? "",
          location: values.newCompanyLocation?.trim() ?? "",
        })
        if (!createdCompanyId) {
          throw new Error("The company was created but no ID was returned.")
        }
        companyId = createdCompanyId
      }

      const payload: ApplicationInput = {
        companyId,
        role: values.role.trim(),
        jobUrl: values.jobUrl?.trim() ?? "",
        jobType: values.jobType,
        workMode: values.workMode || undefined,
        salary: Math.round(Number(values.salary) || 0),
        currency: values.currency,
        status: asDraft ? "saved" : values.status,
        source: values.source,
        appliedAt: values.appliedAt,
        followUpAt: values.followUpAt || "none",
        resumeId: values.resumeId || null,
        notes: values.notes?.trim() ?? "",
      }

      if (isEditing && applicationId) {
        const statusChanged =
          normalizeStatus(application?.status ?? "") !==
          normalizeStatus(payload.status)
        await update.mutateAsync({
          id: applicationId,
          input: payload,
          activity: statusChanged
            ? {
                type: "status_change",
                title: `Moved to ${STATUS_LABELS[payload.status as ApplicationStatus]}`,
                description: `Updated from the edit form.`,
              }
            : undefined,
        })
        toast.success("Application updated", {
          description: `${payload.role} at ${
            companies.find((company) => company.id === companyId)?.name ??
            values.newCompanyName ??
            "the company"
          }`,
        })
      } else {
        await create.mutateAsync(payload)
        toast.success(asDraft ? "Draft saved" : "Application added", {
          description: `${payload.role} at ${
            companies.find((company) => company.id === companyId)?.name ??
            values.newCompanyName ??
            "the company"
          }`,
        })
      }

      close()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong."
      setSubmitError(message)
      toast.error(
        isEditing ? "Couldn't save changes" : "Couldn't add application",
        { description: message }
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setSubmitError(null)
          close()
        }
      }}
    >
      <DialogContent className="flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="text-lg">
            {isEditing ? "Edit application" : "Add application"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the record and keep the next step in view."
              : "Track a role you've applied to, or save one for later."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) => void onValid(values, false))}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 scrollbar-subtle">
            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
              >
                {submitError}
              </div>
            )}

            <FormSection title="Role and company">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Company"
                  htmlFor="companyId"
                  error={form.formState.errors.companyId?.message}
                  required
                  className="sm:col-span-2"
                >
                  <SelectField
                    id="companyId"
                    {...form.register("companyId")}
                    invalid={Boolean(form.formState.errors.companyId)}
                  >
                    <option value="">Select a company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                        {company.location ? ` — ${company.location}` : ""}
                      </option>
                    ))}
                    <option value={NEW_COMPANY}>
                      + Add a new company
                    </option>
                  </SelectField>
                  {isLoading && (
                    <p className="text-[11px] text-muted-foreground">
                      Loading companies…
                    </p>
                  )}
                </Field>

                {usingNewCompany && (
                  <div className="grid gap-4 rounded-lg border border-border bg-muted/30 p-3 sm:col-span-2 sm:grid-cols-2">
                    <Field
                      label="New company name"
                      htmlFor="newCompanyName"
                      error={form.formState.errors.newCompanyName?.message}
                      required
                      className="sm:col-span-2"
                    >
                      <Input
                        id="newCompanyName"
                        placeholder="e.g. Linear"
                        {...form.register("newCompanyName")}
                        aria-invalid={Boolean(
                          form.formState.errors.newCompanyName
                        )}
                      />
                    </Field>
                    <Field
                      label="Website"
                      htmlFor="newCompanyWebsite"
                      error={form.formState.errors.newCompanyWebsite?.message}
                      hint="Optional"
                    >
                      <Input
                        id="newCompanyWebsite"
                        placeholder="linear.app"
                        {...form.register("newCompanyWebsite")}
                      />
                    </Field>
                    <Field
                      label="Industry"
                      htmlFor="newCompanyIndustry"
                      hint="Optional"
                    >
                      <Input
                        id="newCompanyIndustry"
                        placeholder="Developer tools"
                        {...form.register("newCompanyIndustry")}
                      />
                    </Field>
                    <Field
                      label="Location"
                      htmlFor="newCompanyLocation"
                      hint="Optional"
                      className="sm:col-span-2"
                    >
                      <Input
                        id="newCompanyLocation"
                        placeholder="Bengaluru, India"
                        {...form.register("newCompanyLocation")}
                      />
                    </Field>
                  </div>
                )}

                <Field
                  label="Role"
                  htmlFor="role"
                  error={form.formState.errors.role?.message}
                  required
                >
                  <Input
                    id="role"
                    placeholder="Backend Engineering Intern"
                    {...form.register("role")}
                    aria-invalid={Boolean(form.formState.errors.role)}
                  />
                </Field>

                <Field
                  label="Job posting URL"
                  htmlFor="jobUrl"
                  error={form.formState.errors.jobUrl?.message}
                  hint="Optional"
                >
                  <Input
                    id="jobUrl"
                    placeholder="https://…"
                    {...form.register("jobUrl")}
                  />
                </Field>

                <Field
                  label="Employment type"
                  htmlFor="jobType"
                  error={form.formState.errors.jobType?.message}
                  required
                >
                  <SelectField id="jobType" {...form.register("jobType")}>
                    {JOB_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </SelectField>
                </Field>

                <Field
                  label="Application source"
                  htmlFor="source"
                  error={form.formState.errors.source?.message}
                  required
                >
                  <SelectField id="source" {...form.register("source")}>
                    {SOURCES.map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </SelectField>
                </Field>
              </div>
            </FormSection>

            <FormSection title="Compensation and status">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="Salary / stipend"
                  htmlFor="salary"
                  error={form.formState.errors.salary?.message}
                  required
                  className="sm:col-span-2"
                >
                  <div className="flex gap-2">
                    <SelectField
                      aria-label="Currency"
                      className="w-[92px] shrink-0"
                      {...form.register("currency")}
                    >
                      {CURRENCIES.map((currency) => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </SelectField>
                    <Input
                      id="salary"
                      type="number"
                      min={0}
                      step={1000}
                      inputMode="numeric"
                      placeholder="30000"
                      {...form.register("salary")}
                      aria-invalid={Boolean(form.formState.errors.salary)}
                    />
                  </div>
                </Field>

                <Field label="Status" htmlFor="status" required>
                  <SelectField id="status" {...form.register("status")}>
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </SelectField>
                </Field>

                <Field
                  label="Applied on"
                  htmlFor="appliedAt"
                  error={form.formState.errors.appliedAt?.message}
                  required
                >
                  <Input
                    id="appliedAt"
                    type="date"
                    {...form.register("appliedAt")}
                  />
                </Field>

                <Field
                  label="Follow-up date"
                  htmlFor="followUpAt"
                  error={form.formState.errors.followUpAt?.message}
                  hint="Optional"
                >
                  <Input
                    id="followUpAt"
                    type="date"
                    {...form.register("followUpAt")}
                  />
                </Field>

                <Field label="Work mode" htmlFor="workMode">
                  <SelectField id="workMode" {...form.register("workMode")}>
                    <option value="">Not specified</option>
                    {WORK_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </SelectField>
                </Field>

                <Field
                  label="Resume version"
                  htmlFor="resumeId"
                  hint="Optional"
                >
                  <SelectField id="resumeId" {...form.register("resumeId")}>
                    <option value="">Not linked</option>
                    {resumes.map((resume) => (
                      <option key={resume.id} value={resume.id}>
                        {resume.label}
                      </option>
                    ))}
                  </SelectField>
                </Field>
              </div>
            </FormSection>

            <FormSection title="Notes">
              <Field
                label="Personal notes"
                htmlFor="notes"
                error={form.formState.errors.notes?.message}
                hint="Job description, referral names, prep notes"
              >
                <Textarea
                  id="notes"
                  rows={5}
                  placeholder="What stood out? Who referred you? What should you prepare?"
                  {...form.register("notes")}
                />
              </Field>
            </FormSection>
          </div>

          <DialogFooter className="mx-0 mb-0 flex-row justify-between gap-2 rounded-none border-t bg-card px-5 py-3">
            <Button
              type="button"
              variant="ghost"
              onClick={form.handleSubmit((values) => void onValid(values, true))}
              disabled={pending}
              className="text-muted-foreground"
            >
              Save as draft
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={close}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : isEditing ? null : (
                  <Plus className="size-3.5" />
                )}
                {pending
                  ? "Saving…"
                  : isEditing
                    ? "Save changes"
                    : "Add application"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function emptyValues(): FormValues {
  return {
    companyId: "",
    newCompanyName: "",
    newCompanyWebsite: "",
    newCompanyIndustry: "",
    newCompanyLocation: "",
    role: "",
    jobUrl: "",
    jobType: "Internship",
    salary: "",
    currency: DEFAULT_CURRENCY,
    status: "applied",
    source: "Career page",
    appliedAt: todayInput(),
    followUpAt: "",
    workMode: "",
    resumeId: "",
    notes: "",
  }
}

export type { FormValues as ApplicationFormValues }
