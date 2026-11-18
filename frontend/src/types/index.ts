export type ApplicationStatus =
  | "saved"
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected"

export type JobType = "Internship" | "Full-time" | "Contract"

export type WorkMode = "Remote" | "Hybrid" | "On-site"

export type Priority = "high" | "medium" | "low"

/**
 * Mirrors the applications table in the backend.
 * `salary` is a plain integer; the currency tells us how to render it.
 */
export type Application = {
  id: string
  companyId: string
  role: string
  jobUrl: string | null
  jobType: string
  salary: number
  currency: string
  status: string
  source: string
  appliedAt: string
  followUpAt: string
  notes: string | null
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
  salary: number
  currency: string
  status: string
  source: string
  appliedAt: string
  followUpAt: string
  notes: string
}

/** An application joined with its company, plus local-only metadata. */
export type ApplicationView = Application & {
  company: Company | null
  workMode?: WorkMode
  priority: Priority
}

export type CompanyInput = {
  name: string
  website: string
  industry: string
  location: string
}

export type Contact = {
  id: string
  companyId: string
  name: string
  designation: string
  email: string
  linkedinUrl?: string
  notes?: string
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
  applicationId?: string
  companyId?: string
  type: ActivityType
  title: string
  description?: string
  occurredAt: string
}

export type FollowUpView = {
  application: ApplicationView
  dueAt: Date
  priority: Priority
  overdue: boolean
  dueToday: boolean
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
}

export type ViewMode = "table" | "board"

export type UserProfile = {
  name: string
  email: string
  headline: string
}
