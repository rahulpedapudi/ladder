import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applicationTable } from "./application";
import { companyTable } from "./company";

export const activityTable = sqliteTable("activities", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  applicationId: text("application_id").references(() => applicationTable.id, {
    onDelete: "cascade",
  }),

  companyId: text("company_id").references(() => companyTable.id, {
    onDelete: "cascade",
  }),

  type: text("type", {
    enum: [
      "applied",
      "email_sent",
      "email_received",
      "call",
      "interview",
      "follow_up",
      "status_change",
      "note",
    ],
  }).notNull(),

  title: text("title").notNull(),

  description: text("description"),

  occurredAt: text("occurred_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});
