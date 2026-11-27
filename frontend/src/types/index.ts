export type ApplicationStatus =
  "saved" | "applied" | "screening" | "interview" | "offer" | "rejected"

export type JobType = "Internship" | "Full-time" | "Contract"

export type WorkMode = "Remote" | "Hybrid" | "On-site"

export type Priority = "high" | "medium" | "low"

/**
 * Mirrors the applications table in the backend. `jobType`, `workMode` and
 * `source` are stored in canonical lowercase form by the API and normalized
 * for display by the UI.
 */
export type Application = {
  id: string
  companyId: string
  role: string
  jobUrl: string | null
  jobType: string
  workMode: string | null
  salary: number | null
  currency: string
  status: string
  source: string | null
  appliedAt: string
  followUpAt: string | null
  resumeId: string | null
  /** The resume version mapped to this application, if any. */
  resume: { id: string; label: string; fileName: string } | null
  notes: string | null
  followUpId?: string | null
}

export type Resume = {
  id: string
  label: string
  fileName: string
  storageKey: string
  sizeBytes: number
  notes: string | null
  createdAt: string
  /** How many applications currently use this version. */
  usageCount: number
}

/** Mirrors the companies table in the backend. */
export type Company = {
  id: string
  name: string
  website: string | null
  industry: string | null
  location: string | null
}

export type ApplicationInput = {
  companyId: string
  role: string
  jobUrl: string
  jobType: string
  workMode?: string
  salary: number
  currency: string
  status: string
  source: string
  appliedAt: string
  followUpAt: string
  resumeId?: string | null
  notes: string
}

/** An application joined with its company, plus derived metadata. */
export type ApplicationView = Application & {
  company: Company | null
  priority: Priority
}

export type CompanyInput = {
  name: string
  website: string
  industry: string
  location: string
}

/** Mirrors the contacts table in the backend. */
export type Contact = {
  id: string
  companyId: string
  name: string
  designation: string | null
  email: string | null
  linkedinUrl: string | null
  notes: string | null
  createdAt: string
}

export type ActivityType =
  | "applied"
  | "email_sent"
  | "email_received"
  | "call"
  | "interview"
  | "follow_up"
  | "status_change"
  | "note"

export type Activity = {
  id: string
  applicationId: string | null
  companyId: string | null
  type: ActivityType
  title: string
  description: string | null
  occurredAt: string
}

/** A follow-up record returned by the API, with its application joined in. */
export type FollowUpRecord = {
  id: string
  applicationId: string
  dueAt: string
  completedAt: string | null
  notes: string | null
  createdAt: string
  application: Application & { company: Company | null }
}

export type FollowUpView = {
  id: string
  application: ApplicationView
  dueAt: Date
  priority: Priority
  overdue: boolean
  dueToday: boolean
}

export type CompletedFollowUp = {
  id: string
  applicationId: string
  companyName: string
  role: string
  dueAt: string
  completedAt: string
}

export type DashboardStats = {
  total: number
  active: number
  interviews: number
  offers: number
  responseRate: number | null
  submitted: number
  responses: number
  addedThisWeek: number
  awaitingReply: number
  followUpsDue: number
  followUpsOverdue: number
  followUpsToday: number
  followUpsScheduled: number
  stageCounts: Record<ApplicationStatus, number>
}

export type ViewMode = "table" | "board"

export type AgentStep = {
  tool: string
  args: Record<string, unknown>
  ok: boolean
}

export type AgentReply = {
  reply: string
  steps: AgentStep[]
}

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  steps?: AgentStep[]
}

export type UserProfile = {
  name: string
  email: string
  headline: string
}
