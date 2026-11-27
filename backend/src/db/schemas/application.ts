import { text, sqliteTable, integer } from "drizzle-orm/sqlite-core";
import { companyTable } from "./company";
import { resumeTable } from "./resume";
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

  jobType: text("job_type", {
    enum: ["internship", "full-time", "contract"],
  }).notNull(),

  workMode: text("work_mode", {
    enum: ["hybrid", "remote", "on-site"],
  }),

  salary: integer("salary"),

  currency: text("currency").default("INR").notNull(),

  status: text("status", {
    enum: ["saved", "applied", "interview", "screening", "rejected", "offer"],
  }).notNull(),

  source: text("source", {
    enum: ["career-page", "linkedin", "referral", "cold-email", "other"],
  }),

  appliedAt: text("applied_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),

  followUpAt: text("follow_up_at"),

  // Version of the resume that was sent for this application
  resumeId: text("resume_id").references(() => resumeTable.id, {
    onDelete: "set null",
  }),

  notes: text("notes"),
});
