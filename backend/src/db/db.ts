import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";

// Load backend/.env first, then fall back to src/.env for values that only
// exist there. Values already set in the environment or the first file win.
dotenv.config();
dotenv.config({ path: "src/.env" });

const client = createClient({ url: "file:data.db" });

// Cascade deletes only work when SQLite foreign keys are enabled per
// connection. Drizzle never turns them on by itself.
await client.execute("PRAGMA foreign_keys = ON");

export const db = drizzle({ client });
