import Database from "better-sqlite3";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));

const dbPath = resolve(currentDir, "../../database/ecommerce.db");

if (!existsSync(dbPath)) {
  throw new Error(`Database file not found at path: ${dbPath}`);
}

const db = new Database(dbPath);

console.error("SQLite Database Connected");

export default db;
