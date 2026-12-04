// Anonymous aggregate counters only. Neon in production, local JSONL in development. PRACTICE_STORE=db|jsonl overrides.
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export type Counter = "sessions_started" | "turns_paced" | "hints_held" | "llm_calls";
export type Delta = Partial<Record<Counter, number>>;
export type Stats = Record<Counter, number>;
const zero = (): Stats => ({ sessions_started: 0, turns_paced: 0, hints_held: 0, llm_calls: 0 });
const today = () => new Date().toISOString().slice(0, 10);

function store(): "db" | "jsonl" {
  const v = process.env.PRACTICE_STORE;
  if (v === "db" || v === "jsonl") return v;
  return process.env.NODE_ENV === "production" ? "db" : "jsonl";
}
const file = () => path.join(process.env.PRACTICE_DIR ?? path.join(process.cwd(), "data", "practice"), "stats.jsonl");
const sql = () => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("no database");
  return neon(url);
};

/** Adds to today's row and returns today's totals. Throws if the store is unavailable. */
export async function bump(d: Delta): Promise<Stats> {
  const v = { ...zero(), ...d };
  if (store() === "jsonl") {
    await mkdir(path.dirname(file()), { recursive: true });
    await appendFile(file(), JSON.stringify({ day: today(), ...d }) + "\n");
    return read(today());
  }
  const rows = await sql()`
    insert into practice_stats (day, sessions_started, turns_paced, hints_held, llm_calls)
    values ((now() at time zone 'utc')::date, ${v.sessions_started}, ${v.turns_paced}, ${v.hints_held}, ${v.llm_calls})
    on conflict (day) do update set sessions_started = practice_stats.sessions_started + excluded.sessions_started,
      turns_paced = practice_stats.turns_paced + excluded.turns_paced, hints_held = practice_stats.hints_held + excluded.hints_held,
      llm_calls = practice_stats.llm_calls + excluded.llm_calls
    returning sessions_started, turns_paced, hints_held, llm_calls`;
  return toStats(rows[0]);
}

const toStats = (r: Record<string, unknown> | undefined): Stats => {
  const s = zero();
  for (const k of Object.keys(s) as Counter[]) s[k] = Number(r?.[k] ?? 0);
  return s;
};

/** All-time totals, or one day's when `day` is given. */
export async function read(day?: string): Promise<Stats> {
  if (store() === "jsonl") {
    let text = "";
    try { text = await readFile(file(), "utf8"); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
    const s = zero();
    for (const line of text.split("\n")) {
      if (!line) continue;
      const r = JSON.parse(line);
      if (day && r.day !== day) continue;
      for (const k of Object.keys(s) as Counter[]) s[k] += Number(r[k] ?? 0);
    }
    return s;
  }
  const rows = day
    ? await sql()`select sessions_started, turns_paced, hints_held, llm_calls from practice_stats where day = ${day}`
    : await sql()`select sum(sessions_started) as sessions_started, sum(turns_paced) as turns_paced, sum(hints_held) as hints_held, sum(llm_calls) as llm_calls from practice_stats`;
  return toStats(rows[0]);
}

/** Reserves one model call against the daily cap. Fails closed: if the counter cannot be written, no model call is made. */
export async function reserveModelCall(cap = Number(process.env.PRACTICE_LLM_DAILY_CAP || 500)): Promise<boolean> {
  try {
    return (await bump({ llm_calls: 1 })).llm_calls <= cap;
  } catch {
    return false;
  }
}
