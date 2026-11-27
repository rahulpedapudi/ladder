import { HttpError } from "./errors";

export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
] as const;

export const JOB_TYPES = ["internship", "full-time", "contract"] as const;

export const WORK_MODES = ["remote", "hybrid", "on-site"] as const;

export const SOURCES = [
  "career-page",
  "linkedin",
  "referral",
  "cold-email",
  "other",
] as const;

export const ACTIVITY_TYPES = [
  "applied",
  "email_sent",
  "email_received",
  "call",
  "interview",
  "follow_up",
  "status_change",
  "note",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type JobType = (typeof JOB_TYPES)[number];
export type WorkMode = (typeof WORK_MODES)[number];
export type Source = (typeof SOURCES)[number];
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function requireBody(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
  return value;
}

export function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${field} is required`);
  }
  return value.trim();
}

export function optionalString(
  value: unknown,
  field: string,
): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a string`);
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function optionalNumber(
  value: unknown,
  field: string,
): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new HttpError(400, `${field} must be a positive number`);
  }
  return Math.round(parsed);
}

function normalizeEnum<T extends readonly string[]>(
  value: unknown,
  allowed: T,
  field: string,
): T[number] {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  const compact = raw.replace(/[\s_]+/g, "-");

  if ((allowed as readonly string[]).includes(compact)) {
    return compact as T[number];
  }

  throw new HttpError(
    400,
    `${field} must be one of: ${allowed.join(", ")}`,
  );
}

export function normalizeStatus(value: unknown): ApplicationStatus {
  return normalizeEnum(value, APPLICATION_STATUSES, "status");
}

export function normalizeJobType(value: unknown): JobType {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw.includes("intern")) return "internship";
  if (raw.includes("contract") || raw.includes("freelance")) return "contract";
  return normalizeEnum(value, JOB_TYPES, "jobType");
}

export function normalizeWorkMode(value: unknown): WorkMode | null {
  if (value === undefined || value === null || value === "") return null;
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw.startsWith("on")) return "on-site";
  return normalizeEnum(value, WORK_MODES, "workMode");
}

export function normalizeSource(value: unknown): Source | null {
  if (value === undefined || value === null || value === "") return null;
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw.includes("linkedin")) return "linkedin";
  if (raw.includes("referral") || raw.includes("refer")) return "referral";
  if (raw.includes("cold")) return "cold-email";
  if (raw.includes("career") || raw.includes("website")) return "career-page";
  if (raw.includes("other")) return "other";
  return normalizeEnum(value, SOURCES, "source");
}

export function normalizeActivityType(value: unknown): ActivityType {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  const compact = raw.replace(/[\s-]+/g, "_");

  if ((ACTIVITY_TYPES as readonly string[]).includes(compact)) {
    return compact as ActivityType;
  }

  throw new HttpError(400, `type must be one of: ${ACTIVITY_TYPES.join(", ")}`);
}

/**
 * Converts user input ("2026-11-27", an ISO timestamp or "none") into a
 * canonical value. Date-only values are stored as YYYY-MM-DD so sorting stays
 * stable.
 */
export function normalizeDate(
  value: unknown,
  field: string,
  options: { dateOnly?: boolean } = {},
): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a date string`);
  }

  const raw = value.trim();
  if (!raw || raw.toLowerCase() === "none") return null;

  const parsed = new Date(raw.includes("T") ? raw : raw.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, `${field} must be a valid date`);
  }

  return options.dateOnly
    ? parsed.toISOString().slice(0, 10)
    : parsed.toISOString();
}

export function optionalDate(
  value: unknown,
  field: string,
  options: { dateOnly?: boolean } = {},
): string | null {
  return normalizeDate(value, field, options);
}

export function positiveInt(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.floor(parsed);
}

export function readQueryString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
