import type {
  ActivityType,
  ApplicationStatus,
  JobType,
  WorkMode,
} from "@/types"

export const APP_NAME = "Ladder"

export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
] as const satisfies readonly ApplicationStatus[]

export const ACTIVE_STATUSES: ApplicationStatus[] = [
  "applied",
  "screening",
  "interview",
  "offer",
]

export const RESPONSE_STATUSES: ApplicationStatus[] = [
  "screening",
  "interview",
  "offer",
  "rejected",
]

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: "Saved",
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
}

export const STATUS_DESCRIPTIONS: Record<ApplicationStatus, string> = {
  saved: "Roles worth a closer look",
  applied: "Sent and waiting",
  screening: "A recruiter or assessment round",
  interview: "Talking to the team",
  offer: "A decision to make",
  rejected: "Closed, keep the lesson",
}

export const JOB_TYPES: JobType[] = ["Internship", "Full-time", "Contract"]

export const WORK_MODES: WorkMode[] = ["Remote", "Hybrid", "On-site"]

export const SOURCES = [
  "Career page",
  "LinkedIn",
  "Referral",
  "Cold email",
  "Other",
] as const

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  applied: "Application submitted",
  email_sent: "Email sent",
  email_received: "Reply received",
  call: "Call",
  interview: "Interview",
  follow_up: "Follow-up",
  status_change: "Status change",
  note: "Note",
}

export const DEFAULT_CURRENCY = "INR"

export const NAV_ITEMS = [
  { label: "Overview", to: "/dashboard", icon: "LayoutDashboard" },
  { label: "Applications", to: "/applications", icon: "BriefcaseBusiness" },
  { label: "Resumes", to: "/resumes", icon: "FileText" },
  { label: "Companies", to: "/companies", icon: "Building2" },
  { label: "Contacts", to: "/contacts", icon: "Users" },
  { label: "Follow-ups", to: "/follow-ups", icon: "CalendarClock" },
] as const

export const SECONDARY_NAV_ITEMS = [
  { label: "Assistant", to: "/assistant", icon: "Sparkles" },
  { label: "Settings", to: "/settings", icon: "Settings" },
] as const

export const PAGE_SIZE = 10

export const DEFAULT_PROFILE = {
  name: "Rahul",
  email: "rahulpedapudi.01@gmail.com",
  headline: "CS student",
}

export const API_BASE = import.meta.env.VITE_API_URL ?? "/api"
