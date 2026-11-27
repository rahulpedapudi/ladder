import { and, eq, isNull, ne } from "drizzle-orm";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import { followUpTable } from "../../db/schemas/follow-up";

const ACTIVE_STATUSES = ["applied", "screening", "interview", "offer"];
const RESPONSE_STATUSES = ["screening", "interview", "offer", "rejected"];

type StageCounts = Record<
  "saved" | "applied" | "screening" | "interview" | "offer" | "rejected",
  number
>;

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const raw = value.trim();
  if (!raw) return null;
  const withTime = raw.includes("T")
    ? raw
    : /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? `${raw}T00:00:00`
      : raw.replace(" ", "T");
  const date = new Date(withTime);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function calendarDays(from: Date, to: Date) {
  const a = startOfDay(from).getTime();
  const b = startOfDay(to).getTime();
  return Math.round((b - a) / 86_400_000);
}

export async function getDashboardStats() {
  const [applications, pendingFollowUps] = await Promise.all([
    db.select().from(applicationTable),
    db
      .select({ dueAt: followUpTable.dueAt })
      .from(followUpTable)
      .innerJoin(
        applicationTable,
        eq(followUpTable.applicationId, applicationTable.id),
      )
      .where(
        and(
          isNull(followUpTable.completedAt),
          ne(applicationTable.status, "rejected"),
        ),
      ),
  ]);

  const today = startOfDay(new Date());

  const stageCounts = applications.reduce<StageCounts>(
    (counts, application) => {
      const key = application.status as keyof StageCounts;
      if (key in counts) counts[key] += 1;
      return counts;
    },
    {
      saved: 0,
      applied: 0,
      screening: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    },
  );

  const submitted = applications.filter(
    (application) => application.status !== "saved",
  );
  const responses = applications.filter((application) =>
    RESPONSE_STATUSES.includes(application.status),
  );
  const active = applications.filter((application) =>
    ACTIVE_STATUSES.includes(application.status),
  );

  const addedThisWeek = applications.filter((application) => {
    const appliedAt = parseDate(application.appliedAt);
    if (!appliedAt) return false;
    const days = calendarDays(appliedAt, today);
    return days >= 0 && days <= 7;
  }).length;

  const awaitingReply = applications.filter((application) => {
    if (application.status !== "applied") return false;
    const appliedAt = parseDate(application.appliedAt);
    if (!appliedAt) return false;
    return calendarDays(appliedAt, today) >= 7;
  }).length;

  let followUpsOverdue = 0;
  let followUpsDue = 0;
  let followUpsToday = 0;

  for (const followUp of pendingFollowUps) {
    const dueAt = parseDate(followUp.dueAt);
    if (!dueAt) continue;
    const days = calendarDays(today, dueAt);
    if (days < 0) followUpsOverdue += 1;
    if (days === 0) followUpsToday += 1;
    if (days >= 0 && days <= 7) followUpsDue += 1;
  }

  return {
    total: applications.length,
    active: active.length,
    interviews: stageCounts.interview,
    offers: stageCounts.offer,
    responseRate:
      submitted.length > 0
        ? Math.round((responses.length / submitted.length) * 100)
        : null,
    submitted: submitted.length,
    responses: responses.length,
    addedThisWeek,
    awaitingReply,
    followUpsDue,
    followUpsOverdue,
    followUpsToday,
    followUpsScheduled: pendingFollowUps.length,
    stageCounts,
  };
}
