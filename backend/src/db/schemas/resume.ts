import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const resumeTable = sqliteTable("resumes", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  // Version label shown in the UI, e.g. "Frontend-focused v2"
  label: text("label").notNull(),

  // Original file name of the uploaded PDF
  fileName: text("file_name").notNull(),

  // Key of the object inside the S3 bucket
  storageKey: text("storage_key").notNull(),

  sizeBytes: integer("size_bytes").notNull(),

  notes: text("notes"),

  createdAt: text("created_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});
