import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const companyTable = sqliteTable("companies", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),

  name: text("name").notNull(),
  website: text("website"),
  industry: text("industry"),
  location: text("location"),
});
