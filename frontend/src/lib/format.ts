import {
  differenceInCalendarDays,
  format,
  formatDistanceToNowStrict,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns"
import type { ApplicationStatus, Priority, WorkMode } from "@/types"
import { APPLICATION_STATUSES, JOB_TYPES, STATUS_LABELS } from "./constants"

export function parseDateValue(value?: string | null): Date | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed || trimmed.toLowerCase() === "none") return null

  const isoish = trimmed.includes("T") ? trimmed : trimmed.replace(" ", "T")
  const parsed = parseISO(isoish)
  if (!isValid(parsed)) return null
  return parsed
}

export function formatDate(value?: string | Date | null, fallback = "—"): string {
  const date = value instanceof Date ? value : parseDateValue(value)
  if (!date) return fallback
  return format(date, "d MMM yyyy")
}

export function formatShortDate(
  value?: string | Date | null,
  fallback = "—"
): string {
  const date = value instanceof Date ? value : parseDateValue(value)
  if (!date) return fallback
  return format(date, "d MMM")
}

export function formatDateTime(value?: string | Date | null): string {
  const date = value instanceof Date ? value : parseDateValue(value)
  if (!date) return "—"
  return format(date, "d MMM yyyy, h:mm a")
}

export function formatRelative(value?: string | Date | null): string {
  const date = value instanceof Date ? value : parseDateValue(value)
  if (!date) return "—"
  return formatDistanceToNowStrict(date, { addSuffix: true })
}

export function toDateInput(value?: string | Date | null): string {
  const date = value instanceof Date ? value : parseDateValue(value)
  if (!date) return ""
  return format(date, "yyyy-MM-dd")
}

export function dateFromInput(value: string): string {
  if (!value) return "none"
  const parsed = parseISO(value)
  return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : "none"
}

export function todayInput(): string {
  return format(new Date(), "yyyy-MM-dd")
}

export function daysFromToday(date: Date): number {
  return differenceInCalendarDays(date, startOfDay(new Date()))
}

export function getFollowUpPriority(date: Date | null): Priority {
  if (!date) return "low"
  const days = daysFromToday(date)
  if (days <= 2) return "high"
  if (days <= 7) return "medium"
  return "low"
}

export function normalizeStatus(status: string): ApplicationStatus {
  const lower = status?.toLowerCase()
  return (APPLICATION_STATUSES as readonly string[]).includes(lower)
    ? (lower as ApplicationStatus)
    : "applied"
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[normalizeStatus(status)]
}

export function normalizeJobType(value?: string | null): string {
  const lower = value?.toLowerCase() ?? ""
  const match = JOB_TYPES.find((type) => type.toLowerCase() === lower)
  if (match) return match
  if (lower.includes("intern")) return "Internship"
  if (lower.includes("contract") || lower.includes("freelance"))
    return "Contract"
  return "Full-time"
}

export function normalizeSource(value?: string | null): string {
  const lower = value?.toLowerCase() ?? ""
  if (lower.includes("linkedin")) return "LinkedIn"
  if (lower.includes("referral")) return "Referral"
  if (lower.includes("cold")) return "Cold email"
  if (lower.includes("career") || lower.includes("website"))
    return "Career page"
  return value || "Other"
}

export function normalizeWorkMode(value?: string | null): WorkMode | null {
  const lower = value?.toLowerCase() ?? ""
  if (!lower) return null
  if (lower.includes("remote")) return "Remote"
  if (lower.includes("hybrid")) return "Hybrid"
  if (lower.includes("site") || lower.includes("office")) return "On-site"
  return null
}

export function formatSalary(
  amount: number | null | undefined,
  currency = "INR",
  jobType?: string | null
): string {
  if (!amount || Number.isNaN(amount)) return "Not listed"
  let formatted: string
  try {
    formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    formatted = `${currency} ${amount.toLocaleString("en-IN")}`
  }
  const period = normalizeJobType(jobType ?? "") === "Full-time" ? "/yr" : "/mo"
  return `${formatted}${period}`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function getCompanyMonogram(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return "?"
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase()
}

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`
): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`
}

export function hostnameFromUrl(url?: string | null): string {
  if (!url) return ""
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname
  } catch {
    return url
  }
}

export function isOverdue(date: Date): boolean {
  return daysFromToday(date) < 0
}

export function isDueToday(date: Date): boolean {
  return daysFromToday(date) === 0
}

export function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function formatDueLabel(date: Date): string {
  const days = daysFromToday(date)
  if (days === 0) return "Due today"
  if (days === 1) return "Due tomorrow"
  if (days === -1) return "1 day overdue"
  if (days < 0) return `${Math.abs(days)} days overdue`
  return `Due in ${days} days`
}
