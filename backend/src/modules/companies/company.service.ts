import { eq } from "drizzle-orm";
import { db } from "../../db/db";
import { companyTable } from "../../db/schemas/company";
import type { PatchCompanyBody } from "./company.types";

export const getAllCompanies = async () => {
  const companies = await db.select().from(companyTable);
  return companies;
};

export const insertCompany = async (
  name: string,
  website: string,
  industry: string,
  location: string,
) => {
  const insertedId = await db
    .insert(companyTable)
    .values({
      name,
      website,
      industry,
      location,
    })
    .returning({ id: companyTable.id });

  return insertedId;
};

export const updateCompany = async (id: string, body: PatchCompanyBody) => {
  const updated = await db
    .update(companyTable)
    .set({ ...body })
    .where(eq(companyTable.id, id))
    .returning({ id: companyTable.id });

  return updated;
};
