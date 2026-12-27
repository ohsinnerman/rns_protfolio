import type { Client } from "@libsql/client/web";
import { DOMAINS, PLACEHOLDERS } from "./placeholders.js";

const TABLES = [
  `CREATE TABLE IF NOT EXISTS domains (id TEXT PRIMARY KEY, name TEXT NOT NULL, position INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sites (
     id TEXT PRIMARY KEY, domain_id TEXT NOT NULL REFERENCES domains(id), name TEXT NOT NULL,
     url TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
     image_id TEXT, sample TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS enquiries (
     id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, business TEXT NOT NULL DEFAULT '',
     phone TEXT NOT NULL, field TEXT NOT NULL DEFAULT '', needs TEXT NOT NULL DEFAULT '',
     day TEXT NOT NULL DEFAULT '', time TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS enquiries_by_date ON enquiries(created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS attempts (who TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS attempts_by_who ON attempts(who, at)`,
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)`,
];

/** Changes to tables that already hold data. Each runs once, in order. Only ever add to the end. */
const CHANGES = [`ALTER TABLE sites ADD COLUMN position INTEGER NOT NULL DEFAULT 0`];

async function upgrade(db: Client, done: number): Promise<void> {
  for (let i = done; i < CHANGES.length; i++) {
    // two servers can start at the same moment; the second finds the column already there
    await db.execute(CHANGES[i]!).catch((error: unknown) => { if (!/duplicate column/i.test(String(error))) throw error; });
    await db.execute({ sql: `INSERT INTO meta VALUES ('changes', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, args: [String(i + 1)] });
  }
}

/** Creates the tables on first use, and fills in the placeholders once, so removing them later sticks. */
export async function prepare(db: Client): Promise<void> {
  await db.batch(TABLES, "write");
  const meta = new Map((await db.execute(`SELECT key, value FROM meta`)).rows.map((row) => [row.key, row.value]));
  await upgrade(db, Number(meta.get("changes") ?? 0));
  if (meta.has("seeded")) return;
  const now = new Date().toISOString();
  await db.batch(
    [
      ...DOMAINS.map(([id, name], position) => ({ sql: `INSERT OR IGNORE INTO domains VALUES (?, ?, ?)`, args: [id, name, position] })),
      ...PLACEHOLDERS.map((p) => ({
        sql: `INSERT OR IGNORE INTO sites (id, domain_id, name, note, sample, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [`sample-${p.sample}`, p.domain, p.name, p.note, p.sample, now, now],
      })),
      { sql: `INSERT OR IGNORE INTO meta VALUES ('seeded', ?)`, args: [now] },
    ],
    "write",
  );
}

/** True while `who` has made fewer than `limit` tries in the last `minutes`. Counts this one. */
export async function allow(db: Client, who: string, limit: number, minutes: number): Promise<boolean> {
  const now = Date.now();
  const [, , count] = await db.batch(
    [
      { sql: `DELETE FROM attempts WHERE at < ?`, args: [now - 24 * 60 * 60_000] },
      { sql: `INSERT INTO attempts VALUES (?, ?)`, args: [who, now] },
      { sql: `SELECT COUNT(*) AS n FROM attempts WHERE who = ? AND at > ?`, args: [who, now - minutes * 60_000] },
    ],
    "write",
  );
  return Number(count!.rows[0]!.n) <= limit;
}
