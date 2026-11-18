import { text, sqliteTable, integer } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";
import { sql } from "drizzle-orm";

export const applicationTable = sqliteTable("applications", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  companyId: text("company_id")
    .notNull()
    .references(() => companyTable.id, { onDelete: "cascade" }),

  // job role example: SDE Intern
  role: text("role").notNull(),

  jobUrl: text("job_url"),

  // intern, full time, contract
  jobType: text("job_type").notNull(),

  // hybrid, remote, offline
  workMode: text("work_mode").notNull(),

  salary: integer("salary"),

  currency: text("currency").default("INR").notNull(),

  status: text("status").notNull(),

  source: text("source").notNull(),

  appliedAt: text("applied_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),

  followUpAt: text("follow_up_at").notNull(),

  notes: text("notes"),
});
