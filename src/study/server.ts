import { randomInt, randomUUID } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export const CONSENT_VERSION = "adult-v1-draft";
export const CONDITIONS = ["aria_pace", "immediate_baseline"] as const;
export type Condition = (typeof CONDITIONS)[number];

/** Off in production unless STUDY_ENABLED=true; on locally unless STUDY_ENABLED=false. */
export function studyEnabled(): boolean {
  const v = process.env.STUDY_ENABLED;
  if (v === "true") return true;
  if (v === "false") return false;
  return process.env.NODE_ENV !== "production";
}

/** JSONL on local disk in development; Neon in production. STUDY_STORE=db|jsonl overrides. */
function store(): "db" | "jsonl" {
  const v = process.env.STUDY_STORE;
  if (v === "db" || v === "jsonl") return v;
  return process.env.NODE_ENV === "production" ? "db" : "jsonl";
}

async function jsonl(name: string, row: object) {
  const dir = path.join(process.cwd(), "data", "study");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, name), JSON.stringify({ ...row, created_at: new Date().toISOString() }) + "\n");
}

export async function createParticipant(): Promise<{ participantId: string; condition: Condition }> {
  const participantId = randomUUID();
  const condition = CONDITIONS[randomInt(2)];
  if (store() === "jsonl") {
    await jsonl("participants.jsonl", { participant_id: participantId, condition, consent_version: CONSENT_VERSION, age_18_plus_attested: true });
  } else {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("no database");
    await neon(url)`insert into study_participants (participant_id, condition, consent_version, age_18_plus_attested) values (${participantId}, ${condition}, ${CONSENT_VERSION}, true)`;
  }
  return { participantId, condition };
}

export type StudyEvent = {
  participant_id: string; condition: Condition; problem_id: string; problem_index: number;
  keystroke_pause_ms: number | null; first_response_ms: number | null; time_on_task_ms: number; solved: boolean; attempts: number;
  first_attempt_correct: boolean | null; risk_at_first_attempt: number | null; hint_triggered_by: "system" | "user_request" | null;
  system_hints: number; user_hints: number; helpfulness_1_5: number; annoyance_1_5: number;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const intIn = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const intOrNull = (v: unknown, lo: number, hi: number) => v === null || intIn(v, lo, hi);

/** Returns a clean event or an error string. */
export function validateEvent(b: Record<string, unknown>): StudyEvent | string {
  if (typeof b.participant_id !== "string" || !UUID.test(b.participant_id)) return "participant_id";
  if (!CONDITIONS.includes(b.condition as Condition)) return "condition";
  if (typeof b.problem_id !== "string" || !/^[a-z]+-\d{2}$/.test(b.problem_id)) return "problem_id";
  if (!intIn(b.problem_index, 0, 50)) return "problem_index";
  if (!intOrNull(b.keystroke_pause_ms, 0, 3_600_000)) return "keystroke_pause_ms";
  if (!intOrNull(b.first_response_ms, 0, 3_600_000)) return "first_response_ms";
  if (!intIn(b.time_on_task_ms, 0, 7_200_000)) return "time_on_task_ms";
  if (typeof b.solved !== "boolean") return "solved";
  if (!intIn(b.attempts, 0, 200)) return "attempts";
  if (b.first_attempt_correct !== null && typeof b.first_attempt_correct !== "boolean") return "first_attempt_correct";
  if (b.risk_at_first_attempt !== null && !(typeof b.risk_at_first_attempt === "number" && b.risk_at_first_attempt >= 0 && b.risk_at_first_attempt <= 1)) return "risk_at_first_attempt";
  if (b.hint_triggered_by !== null && b.hint_triggered_by !== "system" && b.hint_triggered_by !== "user_request") return "hint_triggered_by";
  if (!intIn(b.system_hints, 0, 20) || !intIn(b.user_hints, 0, 20)) return "hints";
  if (!intIn(b.helpfulness_1_5, 1, 5) || !intIn(b.annoyance_1_5, 1, 5)) return "ratings";
  return b as unknown as StudyEvent;
}

export async function saveEvent(e: StudyEvent): Promise<boolean> {
  if (store() === "jsonl") {
    await jsonl("events.jsonl", e);
    return true;
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("no database");
  // Insert only if the participant exists with the same condition; one row per (participant, problem_index).
  const rows = await neon(url)`
    insert into study_events (participant_id, condition, problem_id, problem_index, keystroke_pause_ms, first_response_ms, time_on_task_ms, solved, attempts,
      first_attempt_correct, risk_at_first_attempt, hint_triggered_by, system_hints, user_hints, helpfulness_1_5, annoyance_1_5)
    select p.participant_id, p.condition, ${e.problem_id}, ${e.problem_index}, ${e.keystroke_pause_ms}, ${e.first_response_ms}, ${e.time_on_task_ms}, ${e.solved}, ${e.attempts},
      ${e.first_attempt_correct}, ${e.risk_at_first_attempt}, ${e.hint_triggered_by}, ${e.system_hints}, ${e.user_hints}, ${e.helpfulness_1_5}, ${e.annoyance_1_5}
    from study_participants p where p.participant_id = ${e.participant_id} and p.condition = ${e.condition}
    on conflict (participant_id, problem_index) do nothing
    returning id`;
  return rows.length > 0;
}
