import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { applicationTable } from "./application";

/**
 * A follow-up record. Pending rows (completedAt === null) are the next nudge
 * for an application. Completed rows stay around as history.
 */
export const followUpTable = sqliteTable("follow_ups", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  applicationId: text("application_id")
    .notNull()
    .references(() => applicationTable.id, { onDelete: "cascade" }),

  dueAt: text("due_at").notNull(),

  completedAt: text("completed_at"),

  notes: text("notes"),

  createdAt: text("created_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});
