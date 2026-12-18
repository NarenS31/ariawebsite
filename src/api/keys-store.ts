import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export type KeyRecord = { key_hash: string; key_prefix: string; label: string | null; email: string | null; request_count: number; created_at: string; last_used_at: string | null };

/** Neon in production; a local JSON file in development. API_KEYS_STORE=db|file overrides. */
export function keyStore(): "db" | "file" {
  const v = process.env.API_KEYS_STORE;
  if (v === "db" || v === "file") return v;
  return process.env.NODE_ENV === "production" ? "db" : "file";
}
/** Whether keys can be issued: the file store always can; the database store needs DATABASE_URL. Reads config only. */
export function keysAvailable(): boolean {
  return keyStore() === "file" || Boolean(process.env.DATABASE_URL);
}

const file = () => path.join(process.env.API_KEYS_DIR ?? path.join(process.cwd(), "data", "keys"), "keys.json");
const sql = () => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("no database");
  return neon(url);
};

async function readAll(): Promise<Record<string, KeyRecord>> {
  try { return JSON.parse(await readFile(file(), "utf8")); } catch { return {}; }
}
async function writeAll(m: Record<string, KeyRecord>) {
  await mkdir(path.dirname(file()), { recursive: true });
  await writeFile(file(), JSON.stringify(m, null, 1));
}

/** Keys issued in the last hour, across all instances (database) or this machine (file). Used as a global cap. */
export async function issuedLastHour(): Promise<number> {
  if (keyStore() === "file") {
    const cutoff = Date.now() - 3600_000;
    return Object.values(await readAll()).filter((r) => Date.parse(r.created_at) > cutoff).length;
  }
  const rows = await sql()`select count(*)::int as n from api_keys where created_at > now() - interval '1 hour'`;
  return rows[0].n as number;
}

export async function insertKey(r: { key_hash: string; key_prefix: string; label: string | null; email: string | null }): Promise<void> {
  if (keyStore() === "file") {
    const all = await readAll();
    all[r.key_hash] = { ...r, request_count: 0, created_at: new Date().toISOString(), last_used_at: null };
    await writeAll(all);
    return;
  }
  await sql()`insert into api_keys (key_hash, key_prefix, label, email) values (${r.key_hash}, ${r.key_prefix}, ${r.label}, ${r.email})`;
}

/** Counts one request against the key. Returns the new count, or null when the key does not exist. */
export async function useKey(hash: string): Promise<number | null> {
  if (keyStore() === "file") {
    const all = await readAll();
    const r = all[hash];
    if (!r) return null;
    r.request_count += 1;
    r.last_used_at = new Date().toISOString();
    await writeAll(all);
    return r.request_count;
  }
  const rows = await sql()`update api_keys set request_count = request_count + 1, last_used_at = now() where key_hash = ${hash} returning request_count`;
  return rows.length ? Number(rows[0].request_count) : null;
}
