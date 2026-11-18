import { text, sqliteTable, integer } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";

export const contactTable = sqliteTable("contacts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  companyId: text("company_id")
    .notNull()
    .references(() => companyTable.id, { onDelete: "cascade" }),

  name: text("name").notNull(),

  designation: text("designation").notNull(),

  email: text("email").notNull(),

  linkedInUrl: text("linkedin_url"),

  notes: text("notes"),
});
