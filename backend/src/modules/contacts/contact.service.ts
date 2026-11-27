import { and, asc, eq, like, or, sql } from "drizzle-orm";
import { db } from "../../db/db";
import { companyTable } from "../../db/schemas/company";
import { contactTable } from "../../db/schemas/contact";
import { HttpError } from "../../lib/errors";
import {
  optionalString,
  readQueryString,
  requireBody,
  requiredString,
} from "../../lib/values";

export type ContactListOptions = {
  companyId?: string;
  search?: string;
};

export async function getAllContacts(options: ContactListOptions = {}) {
  const conditions = [];

  if (options.companyId) {
    conditions.push(eq(contactTable.companyId, options.companyId));
  }
  if (options.search) {
    const needle = `%${options.search}%`;
    conditions.push(
      or(
        like(contactTable.name, needle),
        like(contactTable.designation, needle),
        like(contactTable.email, needle),
      ),
    );
  }

  return db
    .select()
    .from(contactTable)
    .where(conditions.length ? and(...conditions) : sql`1 = 1`)
    .orderBy(asc(contactTable.name));
}

export async function getContactById(id: string) {
  const [contact] = await db
    .select()
    .from(contactTable)
    .where(eq(contactTable.id, id))
    .limit(1);

  if (!contact) throw new HttpError(404, "Contact not found");
  return contact;
}

async function ensureCompanyExists(companyId: string) {
  const [company] = await db
    .select({ id: companyTable.id })
    .from(companyTable)
    .where(eq(companyTable.id, companyId))
    .limit(1);

  if (!company) throw new HttpError(400, "Unknown companyId");
}

export async function insertContact(body: unknown) {
  const input = requireBody(body);
  const companyId = requiredString(input.companyId, "companyId");
  await ensureCompanyExists(companyId);

  const [inserted] = await db
    .insert(contactTable)
    .values({
      companyId,
      name: requiredString(input.name, "name"),
      designation: optionalString(input.designation, "designation"),
      email: optionalString(input.email, "email"),
      linkedinUrl: optionalString(input.linkedinUrl, "linkedinUrl"),
      notes: optionalString(input.notes, "notes"),
    })
    .returning({ id: contactTable.id });

  return inserted!.id;
}

export async function updateContact(id: string, body: unknown) {
  const input = requireBody(body);
  const changes: Partial<typeof contactTable.$inferInsert> = {};

  if ("companyId" in input) {
    const companyId = requiredString(input.companyId, "companyId");
    await ensureCompanyExists(companyId);
    changes.companyId = companyId;
  }
  if ("name" in input) changes.name = requiredString(input.name, "name");
  if ("designation" in input) {
    changes.designation = optionalString(input.designation, "designation");
  }
  if ("email" in input) changes.email = optionalString(input.email, "email");
  if ("linkedinUrl" in input) {
    changes.linkedinUrl = optionalString(input.linkedinUrl, "linkedinUrl");
  }
  if ("notes" in input) changes.notes = optionalString(input.notes, "notes");

  if (Object.keys(changes).length === 0) return getContactById(id);

  const [updated] = await db
    .update(contactTable)
    .set(changes)
    .where(eq(contactTable.id, id))
    .returning();

  if (!updated) throw new HttpError(404, "Contact not found");
  return updated;
}

export async function removeContact(id: string) {
  const [deleted] = await db
    .delete(contactTable)
    .where(eq(contactTable.id, id))
    .returning({ id: contactTable.id });

  if (!deleted) throw new HttpError(404, "Contact not found");
  return deleted.id;
}

export function parseContactQuery(query: Record<string, unknown>) {
  return {
    companyId:
      readQueryString(query.companyId) ?? readQueryString(query.company),
    search: readQueryString(query.search) ?? readQueryString(query.q),
  } satisfies ContactListOptions;
}
