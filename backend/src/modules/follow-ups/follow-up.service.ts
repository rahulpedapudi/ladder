import { and, desc, eq, getTableColumns, isNull, sql } from "drizzle-orm";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import { companyTable } from "../../db/schemas/company";
import { followUpTable } from "../../db/schemas/follow-up";
import { HttpError } from "../../lib/errors";
import {
  normalizeDate,
  optionalString,
  positiveInt,
  readQueryString,
  requireBody,
  requiredString,
} from "../../lib/values";

export type FollowUpListOptions = {
  status?: "pending" | "completed" | "all";
  applicationId?: string;
  companyId?: string;
  limit?: number;
};

const selection = {
  followUp: getTableColumns(followUpTable),
  application: getTableColumns(applicationTable),
  company: getTableColumns(companyTable),
};

function toFollowUpView(row: {
  followUp: typeof followUpTable.$inferSelect;
  application: typeof applicationTable.$inferSelect;
  company: typeof companyTable.$inferSelect;
}) {
  return {
    ...row.followUp,
    application: {
      ...row.application,
      company: row.company,
      followUpId: row.followUp.completedAt ? null : row.followUp.id,
    },
  };
}

export async function getAllFollowUps(options: FollowUpListOptions = {}) {
  const conditions = [];

  if (options.status === "pending") {
    conditions.push(isNull(followUpTable.completedAt));
  } else if (options.status === "completed") {
    conditions.push(sql`${followUpTable.completedAt} IS NOT NULL`);
  }
  if (options.applicationId) {
    conditions.push(eq(followUpTable.applicationId, options.applicationId));
  }
  if (options.companyId) {
    conditions.push(eq(applicationTable.companyId, options.companyId));
  }

  const rows = await db
    .select(selection)
    .from(followUpTable)
    .innerJoin(
      applicationTable,
      eq(followUpTable.applicationId, applicationTable.id),
    )
    .innerJoin(companyTable, eq(applicationTable.companyId, companyTable.id))
    .where(conditions.length ? and(...conditions) : sql`1 = 1`)
    .orderBy(
      sql`${followUpTable.completedAt} IS NOT NULL`,
      followUpTable.dueAt,
      desc(followUpTable.createdAt),
    )
    .limit(Math.min(500, Math.max(1, options.limit ?? 200)));

  return rows.map(toFollowUpView);
}

export async function getFollowUpById(id: string) {
  const [row] = await db
    .select(selection)
    .from(followUpTable)
    .innerJoin(
      applicationTable,
      eq(followUpTable.applicationId, applicationTable.id),
    )
    .innerJoin(companyTable, eq(applicationTable.companyId, companyTable.id))
    .where(eq(followUpTable.id, id))
    .limit(1);

  if (!row) throw new HttpError(404, "Follow-up not found");
  return toFollowUpView(row);
}

async function ensureApplication(applicationId: string) {
  const [application] = await db
    .select({ id: applicationTable.id })
    .from(applicationTable)
    .where(eq(applicationTable.id, applicationId))
    .limit(1);

  if (!application) throw new HttpError(400, "Unknown applicationId");
}

async function setApplicationFollowUp(
  applicationId: string,
  followUpAt: string | null,
) {
  await db
    .update(applicationTable)
    .set({ followUpAt })
    .where(eq(applicationTable.id, applicationId));
}

export async function insertFollowUp(body: unknown) {
  const input = requireBody(body);
  const applicationId = requiredString(input.applicationId, "applicationId");
  await ensureApplication(applicationId);

  const dueAt = normalizeDate(input.dueAt ?? input.followUpAt, "dueAt", {
    dateOnly: true,
  });
  if (!dueAt) throw new HttpError(400, "dueAt is required");

  const notes = optionalString(input.notes, "notes");

  const [pending] = await db
    .select({ id: followUpTable.id })
    .from(followUpTable)
    .where(
      and(
        eq(followUpTable.applicationId, applicationId),
        isNull(followUpTable.completedAt),
      ),
    )
    .orderBy(desc(followUpTable.createdAt))
    .limit(1);

  let id: string;
  if (pending) {
    id = pending.id;
    await db
      .update(followUpTable)
      .set({ dueAt, notes })
      .where(eq(followUpTable.id, id));
  } else {
    const [inserted] = await db
      .insert(followUpTable)
      .values({ applicationId, dueAt, notes })
      .returning({ id: followUpTable.id });
    id = inserted!.id;
  }

  await setApplicationFollowUp(applicationId, dueAt);
  return id;
}

export async function updateFollowUp(id: string, body: unknown) {
  const input = requireBody(body);
  const existing = await getFollowUpById(id);
  const changes: Partial<typeof followUpTable.$inferInsert> = {};

  if ("dueAt" in input || "followUpAt" in input) {
    const dueAt = normalizeDate(
      input.dueAt ?? input.followUpAt,
      "dueAt",
      { dateOnly: true },
    );
    if (!dueAt) throw new HttpError(400, "dueAt cannot be empty");
    changes.dueAt = dueAt;
  }
  if ("notes" in input) changes.notes = optionalString(input.notes, "notes");
  if ("completedAt" in input) {
    changes.completedAt =
      input.completedAt === null || input.completedAt === ""
        ? null
        : normalizeDate(input.completedAt, "completedAt");
  }

  if (Object.keys(changes).length === 0) return existing;

  await db
    .update(followUpTable)
    .set(changes)
    .where(eq(followUpTable.id, id));

  const wasPending = existing.completedAt === null;
  const becomesCompleted =
    "completedAt" in changes && changes.completedAt != null;

  if (wasPending && becomesCompleted) {
    await setApplicationFollowUp(existing.applicationId, null);
  } else if (wasPending && changes.dueAt) {
    await setApplicationFollowUp(existing.applicationId, changes.dueAt);
  } else if (existing.completedAt !== null && changes.completedAt === null) {
    await setApplicationFollowUp(existing.applicationId, existing.dueAt);
  }

  return getFollowUpById(id);
}

export async function removeFollowUp(id: string) {
  const existing = await getFollowUpById(id);

  await db.delete(followUpTable).where(eq(followUpTable.id, id));

  if (existing.completedAt === null) {
    await setApplicationFollowUp(existing.applicationId, null);
  }

  return existing.id;
}

export function parseFollowUpQuery(query: Record<string, unknown>) {
  const rawStatus = readQueryString(query.status);
  const status =
    rawStatus === "completed" || rawStatus === "all"
      ? rawStatus
      : rawStatus === "pending"
        ? "pending"
        : "all";
  const limit = readQueryString(query.limit);

  return {
    status,
    applicationId: readQueryString(query.applicationId),
    companyId: readQueryString(query.companyId),
    limit: limit ? positiveInt(limit, 200) : undefined,
  } satisfies FollowUpListOptions;
}
