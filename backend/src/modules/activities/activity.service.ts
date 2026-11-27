import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "../../db/db";
import { activityTable } from "../../db/schemas/activity";
import { applicationTable } from "../../db/schemas/application";
import { HttpError } from "../../lib/errors";
import {
  normalizeActivityType,
  normalizeDate,
  optionalString,
  positiveInt,
  readQueryString,
  requireBody,
  requiredString,
} from "../../lib/values";

export type ActivityListOptions = {
  applicationId?: string;
  companyId?: string;
  type?: string;
  limit?: number;
  offset?: number;
};

export async function getAllActivities(options: ActivityListOptions = {}) {
  const conditions = [];

  if (options.applicationId) {
    conditions.push(eq(activityTable.applicationId, options.applicationId));
  }
  if (options.companyId) {
    conditions.push(eq(activityTable.companyId, options.companyId));
  }
  if (options.type) {
    conditions.push(eq(activityTable.type, normalizeActivityType(options.type)));
  }

  return db
    .select()
    .from(activityTable)
    .where(conditions.length ? and(...conditions) : sql`1 = 1`)
    .orderBy(desc(activityTable.occurredAt))
    .limit(Math.min(500, Math.max(1, options.limit ?? 100)))
    .offset(Math.max(0, options.offset ?? 0));
}

export async function getActivityById(id: string) {
  const [activity] = await db
    .select()
    .from(activityTable)
    .where(eq(activityTable.id, id))
    .limit(1);

  if (!activity) throw new HttpError(404, "Activity not found");
  return activity;
}

async function resolveCompanyId(
  applicationId: string | null,
  companyId: string | null,
) {
  if (!applicationId) return companyId;

  const [application] = await db
    .select({ companyId: applicationTable.companyId })
    .from(applicationTable)
    .where(eq(applicationTable.id, applicationId))
    .limit(1);

  if (!application) throw new HttpError(400, "Unknown applicationId");
  return companyId ?? application.companyId;
}

export async function insertActivity(body: unknown) {
  const input = requireBody(body);
  const applicationId = optionalString(
    input.applicationId,
    "applicationId",
  );
  const companyId = await resolveCompanyId(
    applicationId,
    optionalString(input.companyId, "companyId"),
  );

  const [inserted] = await db
    .insert(activityTable)
    .values({
      applicationId,
      companyId,
      type: normalizeActivityType(input.type),
      title: requiredString(input.title, "title"),
      description: optionalString(input.description, "description"),
      occurredAt:
        normalizeDate(input.occurredAt, "occurredAt") ??
        new Date().toISOString(),
    })
    .returning({ id: activityTable.id });

  return inserted!.id;
}

export async function updateActivity(id: string, body: unknown) {
  const input = requireBody(body);
  const changes: Partial<typeof activityTable.$inferInsert> = {};

  if ("applicationId" in input || "companyId" in input) {
    const applicationId =
      "applicationId" in input
        ? optionalString(input.applicationId, "applicationId")
        : null;
    const companyId =
      "companyId" in input
        ? optionalString(input.companyId, "companyId")
        : null;
    changes.companyId = await resolveCompanyId(applicationId, companyId);
    changes.applicationId = applicationId;
  }
  if ("type" in input) changes.type = normalizeActivityType(input.type);
  if ("title" in input) changes.title = requiredString(input.title, "title");
  if ("description" in input) {
    changes.description = optionalString(input.description, "description");
  }
  if ("occurredAt" in input) {
    changes.occurredAt =
      normalizeDate(input.occurredAt, "occurredAt") ??
      new Date().toISOString();
  }

  if (Object.keys(changes).length === 0) return getActivityById(id);

  const [updated] = await db
    .update(activityTable)
    .set(changes)
    .where(eq(activityTable.id, id))
    .returning();

  if (!updated) throw new HttpError(404, "Activity not found");
  return updated;
}

export async function removeActivity(id: string) {
  const [deleted] = await db
    .delete(activityTable)
    .where(eq(activityTable.id, id))
    .returning({ id: activityTable.id });

  if (!deleted) throw new HttpError(404, "Activity not found");
  return deleted.id;
}

export function parseActivityQuery(query: Record<string, unknown>) {
  const limit = readQueryString(query.limit);
  const offset = readQueryString(query.offset);

  return {
    applicationId: readQueryString(query.applicationId),
    companyId: readQueryString(query.companyId),
    type: readQueryString(query.type),
    limit: limit ? positiveInt(limit, 100) : undefined,
    offset: offset ? positiveInt(offset, 0) : undefined,
  } satisfies ActivityListOptions;
}

// Re-exported so dashboard code can select activity columns without a join.
export const activityColumns = getTableColumns(activityTable);
