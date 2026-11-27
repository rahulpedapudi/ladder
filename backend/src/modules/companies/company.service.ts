import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { db } from "../../db/db";
import { companyTable } from "../../db/schemas/company";
import { HttpError } from "../../lib/errors";
import {
  optionalString,
  positiveInt,
  readQueryString,
  requireBody,
  requiredString,
} from "../../lib/values";

export type CompanyListOptions = {
  search?: string;
  industry?: string;
  location?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

function orderFor(sort?: string) {
  switch (sort) {
    case "name-desc":
      return desc(companyTable.name);
    case "newest":
      return desc(companyTable.name);
    default:
      return asc(companyTable.name);
  }
}

export async function getAllCompanies(options: CompanyListOptions = {}) {
  const conditions = [];

  if (options.search) {
    const needle = `%${options.search}%`;
    conditions.push(
      or(
        like(companyTable.name, needle),
        like(companyTable.industry, needle),
        like(companyTable.location, needle),
      ),
    );
  }
  if (options.industry) {
    conditions.push(like(companyTable.industry, `%${options.industry}%`));
  }
  if (options.location) {
    conditions.push(like(companyTable.location, `%${options.location}%`));
  }

  const where = conditions.length ? and(...conditions) : undefined;
  const paginate = options.page !== undefined || options.pageSize !== undefined;
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.min(200, Math.max(1, options.pageSize ?? 50));

  const query = db.select().from(companyTable).$dynamic();
  if (where) query.where(where);

  const countRow = await db
    .select({ count: sql<number>`count(*)` })
    .from(companyTable)
    .where(where ?? sql`1 = 1`);
  const total = Number(countRow[0]?.count ?? 0);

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

export async function getCompanyById(id: string) {
  const [company] = await db
    .select()
    .from(companyTable)
    .where(eq(companyTable.id, id))
    .limit(1);

  if (!company) throw new HttpError(404, "Company not found");
  return company;
}

export async function insertCompany(body: unknown) {
  const input = requireBody(body);

  const [inserted] = await db
    .insert(companyTable)
    .values({
      name: requiredString(input.name, "name"),
      website: optionalString(input.website, "website"),
      industry: optionalString(input.industry, "industry"),
      location: optionalString(input.location, "location"),
    })
    .returning({ id: companyTable.id });

  return inserted!.id;
}

export async function updateCompany(id: string, body: unknown) {
  const input = requireBody(body);
  const changes: Partial<typeof companyTable.$inferInsert> = {};

  if ("name" in input) changes.name = requiredString(input.name, "name");
  if ("website" in input) {
    changes.website = optionalString(input.website, "website");
  }
  if ("industry" in input) {
    changes.industry = optionalString(input.industry, "industry");
  }
  if ("location" in input) {
    changes.location = optionalString(input.location, "location");
  }

  if (Object.keys(changes).length === 0) {
    return getCompanyById(id);
  }

  const [updated] = await db
    .update(companyTable)
    .set(changes)
    .where(eq(companyTable.id, id))
    .returning();

  if (!updated) throw new HttpError(404, "Company not found");
  return updated;
}

export async function removeCompany(id: string) {
  const [deleted] = await db
    .delete(companyTable)
    .where(eq(companyTable.id, id))
    .returning({ id: companyTable.id });

  if (!deleted) throw new HttpError(404, "Company not found");
  return deleted.id;
}

export function parseCompanyQuery(query: Record<string, unknown>) {
  const page = readQueryString(query.page);
  const pageSize = readQueryString(query.pageSize);

  return {
    search: readQueryString(query.search) ?? readQueryString(query.q),
    industry: readQueryString(query.industry),
    location: readQueryString(query.location),
    sort: readQueryString(query.sort),
    page: page ? positiveInt(page, 1) : undefined,
    pageSize: pageSize ? positiveInt(pageSize, 50) : undefined,
  } satisfies CompanyListOptions;
}
