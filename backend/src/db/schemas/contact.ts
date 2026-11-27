import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";

export const contactTable = sqliteTable("contacts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  companyId: text("company_id")
    .notNull()
    .references(() => companyTable.id, { onDelete: "cascade" }),

  name: text("name").notNull(),

  designation: text("designation"),

  email: text("email"),

  linkedinUrl: text("linkedin_url"),

  notes: text("notes"),

  createdAt: text("created_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});
