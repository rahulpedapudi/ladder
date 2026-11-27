import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNull,
  like,
  or,
  sql,
} from "drizzle-orm";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import { companyTable } from "../../db/schemas/company";
import { followUpTable } from "../../db/schemas/follow-up";
import { resumeTable } from "../../db/schemas/resume";
import { ensureResumeExists } from "../resumes/resume.service";
import { HttpError } from "../../lib/errors";
import {
  normalizeDate,
  normalizeJobType,
  normalizeSource,
  normalizeStatus,
  normalizeWorkMode,
  optionalDate,
  optionalNumber,
  optionalString,
  positiveInt,
  readQueryString,
  requireBody,
  requiredString,
  type ApplicationStatus,
  type JobType,
  type Source,
  type WorkMode,
} from "../../lib/values";

export type ApplicationListOptions = {
  search?: string;
  status?: ApplicationStatus[];
  jobType?: JobType;
  workMode?: WorkMode;
  source?: Source;
  companyId?: string;
  location?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * The pending follow-up id is included on every application so the client can
 * complete it without a second request.
 */
function selection() {
  return {
    ...getTableColumns(applicationTable),
    followUpId: sql<string | null>`(
      SELECT ${followUpTable.id}
      FROM ${followUpTable}
      WHERE ${followUpTable.applicationId} = ${applicationTable.id}
        AND ${followUpTable.completedAt} IS NULL
      ORDER BY ${followUpTable.createdAt} DESC
      LIMIT 1
    )`.as("follow_up_id"),
    resume: {
      id: resumeTable.id,
      label: resumeTable.label,
      fileName: resumeTable.fileName,
    },
  };
}

function orderFor(sort?: string) {
  switch (sort) {
    case "oldest":
      return asc(applicationTable.appliedAt);
    case "salary-asc":
      return asc(sql`coalesce(${applicationTable.salary}, 0)`);
    case "salary-desc":
      return desc(sql`coalesce(${applicationTable.salary}, 0)`);
    case "company":
      return asc(companyTable.name);
    case "role":
      return asc(applicationTable.role);
    case "newest":
    default:
      return desc(applicationTable.appliedAt);
  }
}

async function ensureCompanyExists(companyId: string) {
  const [company] = await db
    .select({ id: companyTable.id })
    .from(companyTable)
    .where(eq(companyTable.id, companyId))
    .limit(1);

  if (!company) throw new HttpError(400, "Unknown companyId");
}

/** Accepts a resume id, or null/\"none\" to clear the mapping. */
async function parseResumeId(value: unknown): Promise<string | null> {
  if (value === undefined || value === null) return null;
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw || raw.toLowerCase() === "none") return null;
  await ensureResumeExists(raw);
  return raw;
}

async function syncPendingFollowUp(
  applicationId: string,
  followUpAt: string | null,
) {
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

  if (followUpAt) {
    if (pending) {
      await db
        .update(followUpTable)
        .set({ dueAt: followUpAt })
        .where(eq(followUpTable.id, pending.id));
    } else {
      await db.insert(followUpTable).values({ applicationId, dueAt: followUpAt });
    }
    return;
  }

  if (pending) {
    await db
      .update(followUpTable)
      .set({ completedAt: new Date().toISOString() })
      .where(eq(followUpTable.id, pending.id));
  }
}

export async function getAllApplications(options: ApplicationListOptions = {}) {
  const conditions = [];

  if (options.search) {
    const needle = `%${options.search}%`;
    conditions.push(
      or(
        like(applicationTable.role, needle),
        like(companyTable.name, needle),
        like(companyTable.location, needle),
      ),
    );
  }
  if (options.status?.length) {
    conditions.push(inArray(applicationTable.status, options.status));
  }
  if (options.jobType) {
    conditions.push(eq(applicationTable.jobType, options.jobType));
  }
  if (options.workMode) {
    conditions.push(eq(applicationTable.workMode, options.workMode));
  }
  if (options.source) {
    conditions.push(eq(applicationTable.source, options.source));
  }
  if (options.companyId) {
    conditions.push(eq(applicationTable.companyId, options.companyId));
  }
  if (options.location) {
    conditions.push(like(companyTable.location, `%${options.location}%`));
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const paginate = options.page !== undefined || options.pageSize !== undefined;
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.min(200, Math.max(1, options.pageSize ?? 50));

  const countRow = await db
    .select({ count: sql<number>`count(*)` })
    .from(applicationTable)
    .leftJoin(
      companyTable,
      eq(applicationTable.companyId, companyTable.id),
    )
    .where(where ?? sql`1 = 1`);
  const total = Number(countRow[0]?.count ?? 0);

  const query = db
    .select(selection())
    .from(applicationTable)
    .leftJoin(companyTable, eq(applicationTable.companyId, companyTable.id))
    .leftJoin(resumeTable, eq(applicationTable.resumeId, resumeTable.id))
    .$dynamic();

  if (where) query.where(where);

  const rows = await (paginate
    ? query
        .orderBy(orderFor(options.sort))
        .limit(pageSize)
        .offset((page - 1) * pageSize)
    : query.orderBy(orderFor(options.sort)));

  return {
    data: rows,
    meta: {
      total,
      page: paginate ? page : 1,
      pageSize: paginate ? pageSize : total,
      pageCount: paginate ? Math.max(1, Math.ceil(total / pageSize)) : 1,
    },
  };
}

export async function getApplicationById(id: string) {
  const [application] = await db
    .select(selection())
    .from(applicationTable)
    .leftJoin(resumeTable, eq(applicationTable.resumeId, resumeTable.id))
    .where(eq(applicationTable.id, id))
    .limit(1);

  if (!application) throw new HttpError(404, "Application not found");
  return application;
}

export async function insertApplication(body: unknown) {
  const input = requireBody(body);

  const companyId = requiredString(input.companyId, "companyId");
  await ensureCompanyExists(companyId);
  const resumeId = await parseResumeId(input.resumeId);

  const followUpAt = normalizeDate(input.followUpAt, "followUpAt", {
    dateOnly: true,
  });

  const [inserted] = await db
    .insert(applicationTable)
    .values({
      companyId,
      role: requiredString(input.role, "role"),
      jobUrl: optionalString(input.jobUrl, "jobUrl"),
      jobType: normalizeJobType(input.jobType),
      workMode: normalizeWorkMode(input.workMode),
      salary: optionalNumber(input.salary, "salary"),
      currency: optionalString(input.currency, "currency") ?? "INR",
      status: normalizeStatus(input.status),
      source: normalizeSource(input.source),
      appliedAt:
        optionalDate(input.appliedAt, "appliedAt", { dateOnly: true }) ??
        todayDateOnly(),
      followUpAt,
      resumeId,
      notes: optionalString(input.notes, "notes"),
    })
    .returning({ id: applicationTable.id });

  const id = inserted!.id;
  if (followUpAt) {
    await db.insert(followUpTable).values({ applicationId: id, dueAt: followUpAt });
  }

  return id;
}

export async function updateApplication(id: string, body: unknown) {
  const input = requireBody(body);
  const existing = await getApplicationById(id);
  const changes: Partial<typeof applicationTable.$inferInsert> = {};
  let followUpAt: string | null | undefined;

  if ("companyId" in input) {
    const companyId = requiredString(input.companyId, "companyId");
    await ensureCompanyExists(companyId);
    changes.companyId = companyId;
  }
  if ("role" in input) changes.role = requiredString(input.role, "role");
  if ("jobUrl" in input) changes.jobUrl = optionalString(input.jobUrl, "jobUrl");
  if ("jobType" in input) changes.jobType = normalizeJobType(input.jobType);
  if ("workMode" in input) {
    changes.workMode = normalizeWorkMode(input.workMode);
  }
  if ("salary" in input) changes.salary = optionalNumber(input.salary, "salary");
  if ("currency" in input) {
    changes.currency = optionalString(input.currency, "currency") ?? "INR";
  }
  if ("status" in input) changes.status = normalizeStatus(input.status);
  if ("source" in input) changes.source = normalizeSource(input.source);
  if ("appliedAt" in input) {
    changes.appliedAt =
      optionalDate(input.appliedAt, "appliedAt", { dateOnly: true }) ??
      existing.appliedAt;
  }
  if ("followUpAt" in input) {
    followUpAt = normalizeDate(input.followUpAt, "followUpAt", {
      dateOnly: true,
    });
    changes.followUpAt = followUpAt;
  }
  if ("resumeId" in input) {
    changes.resumeId = await parseResumeId(input.resumeId);
  }
  if ("notes" in input) changes.notes = optionalString(input.notes, "notes");

  if (Object.keys(changes).length > 0) {
    await db
      .update(applicationTable)
      .set(changes)
      .where(eq(applicationTable.id, id));
  }

  if (followUpAt !== undefined) {
    await syncPendingFollowUp(id, followUpAt);
  }

  return getApplicationById(id);
}

export async function removeApplication(id: string) {
  const [deleted] = await db
    .delete(applicationTable)
    .where(eq(applicationTable.id, id))
    .returning({ id: applicationTable.id });

  if (!deleted) throw new HttpError(404, "Application not found");
  return deleted.id;
}

export function parseApplicationQuery(query: Record<string, unknown>) {
  const page = readQueryString(query.page);
  const pageSize = readQueryString(query.pageSize);
  const status = readQueryString(query.status);
  const jobType = readQueryString(query.jobType);
  const workMode = readQueryString(query.workMode);
  const source = readQueryString(query.source);
  const statuses = status
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => normalizeStatus(value));

  return {
    search: readQueryString(query.search) ?? readQueryString(query.q),
    status: statuses?.length ? statuses : undefined,
    jobType: jobType ? normalizeJobType(jobType) : undefined,
    workMode: workMode ? normalizeWorkMode(workMode) ?? undefined : undefined,
    source: source ? normalizeSource(source) ?? undefined : undefined,
    companyId: readQueryString(query.companyId),
    location: readQueryString(query.location),
    sort: readQueryString(query.sort),
    page: page ? positiveInt(page, 1) : undefined,
    pageSize: pageSize ? positiveInt(pageSize, 50) : undefined,
  } satisfies ApplicationListOptions;
}
