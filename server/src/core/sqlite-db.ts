/** Persistent SQLite database adapter for desktop packaging using Node's built-in node:sqlite. */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Db, Param, Row } from "./db.js";
import { seedReferenceData } from "../auth/permission-catalogue.js";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

const fix = (sql: string) => sql.replace(/\s+FOR UPDATE\b/gi, "");
const conv = (ps: Param[] = []) => ps.map((p) => (p === undefined ? null : typeof p === "boolean" ? (p ? 1 : 0) : p));

function splitSql(sql: string): string[] {
  return sql
    .split("\n")
    .map((l) => l.replace(/--.*$/, ""))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function findSchemaPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(here, "../../db/schema.sql"),
    resolve(here, "../../../db/schema.sql"),
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error(`Could not locate db/schema.sql (checked ${candidates.join(", ")})`);
  return found;
}

export async function createPersistentSqliteDb(dbFilePath: string): Promise<Db> {
  mkdirSync(dirname(dbFilePath), { recursive: true });
  const raw = new DatabaseSync(dbFilePath);
  raw.exec("PRAGMA journal_mode = WAL;");
  raw.exec("PRAGMA foreign_keys = ON;");

  let depth = 0;
  const db: Db = {
    async all(sql, params) {
      return raw.prepare(fix(sql)).all(...(conv(params) as never[])) as Row[];
    },
    async run(sql, params) {
      return Number(raw.prepare(fix(sql)).run(...(conv(params) as never[])).changes);
    },
    async tx(fn) {
      if (depth > 0) return fn(db);
      depth++;
      raw.exec("BEGIN");
      try {
        const out = await fn(db);
        raw.exec("COMMIT");
        return out;
      } catch (e) {
        raw.exec("ROLLBACK");
        throw e;
      } finally {
        depth--;
      }
    },
    async close() {
      raw.close();
    },
  };

  for (const stmt of splitSql(readFileSync(findSchemaPath(), "utf8"))) {
    raw.exec(stmt);
  }
  await seedReferenceData(db);
  return db;
}
