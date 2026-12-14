import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import { join } from "node:path";

const dbPath = join(process.cwd(), "database", "ecommerce.db");
if (!existsSync(dbPath)) {
  throw new Error(`Database file not found at path: ${dbPath}`);
}

const db = new Database(dbPath);

console.log("Sqlite Database Connected");

export default db;
