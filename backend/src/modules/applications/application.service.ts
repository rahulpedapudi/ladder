import { eq } from "drizzle-orm";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import type {
  PatchApplicationBody,
  PostApplicationBody,
} from "./application.types";

export const getAllApplications = async () => {
  const applications = await db.select().from(applicationTable);
  return applications;
};

export const insertApplication = async (body: PostApplicationBody) => {
  const inserted = await db
    .insert(applicationTable)
    .values({ ...body })
    .returning({ id: applicationTable.id });

  return inserted;
};

export const updateApplication = async (
  id: string,
  body: PatchApplicationBody,
) => {
  const updated = await db
    .update(applicationTable)
    .set({ ...body })
    .where(eq(applicationTable.id, id))
    .returning();

  return updated;
};
