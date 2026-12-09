// Tutor rooms are stateless: the code only labels a session, and a tutor's problem list travels in the URL fragment (#set=...),
// which browsers never send to a server. Nothing about a room is stored.
export const ROOM_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
export const ROOM_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;
export const MAX_PROBLEMS = 20;
export const MAX_PROBLEM_CHARS = 500;

export type RoomSet = { problems: string[]; allowPaste: boolean };

export function newRoomCode(random: (n: number) => Uint32Array = (n) => crypto.getRandomValues(new Uint32Array(n))): string {
  return Array.from(random(6), (v) => ROOM_ALPHABET[v % ROOM_ALPHABET.length]).join("");
}

export function cleanProblems(lines: readonly string[]): string[] {
  return lines.map((l) => l.trim().slice(0, MAX_PROBLEM_CHARS)).filter(Boolean).slice(0, MAX_PROBLEMS);
}

export function encodeSet(set: RoomSet): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ p: cleanProblems(set.problems), o: set.allowPaste ? 1 : 0 }));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSet(hash: string): RoomSet | null {
  const m = /(?:^#?|&)set=([A-Za-z0-9_-]+)/.exec(hash);
  if (!m || m[1].length > 60_000) return null;
  try {
    const bin = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!Array.isArray(data.p) || !data.p.every((x: unknown) => typeof x === "string")) return null;
    const problems = cleanProblems(data.p);
    return problems.length ? { problems, allowPaste: data.o === 1 } : null;
  } catch {
    return null;
  }
}

export function roomUrl(origin: string, code: string, set: RoomSet | null): string {
  return `${origin}/practice?room=${code}` + (set && set.problems.length ? `#set=${encodeSet(set)}` : "");
}

import { replayLines, type Replay } from "./replay.ts";

export type Tally = { room: string | null; attempted: number; held: number; shown: number; requested: number; activeMs: number };

/** Counts and a duration only: no problem text, no answers, no names. */
export function receipt(t: Tally, date: string, replays: Replay[] = []): string {
  const mins = Math.floor(t.activeMs / 60000), secs = Math.round((t.activeMs % 60000) / 1000);
  return [
    "ARIA practice receipt",
    `Date: ${date}`,
    `Room: ${t.room ?? "none"}`,
    `Problems attempted: ${t.attempted}`,
    `Hints held (wrong try, tutor stayed quiet): ${t.held}`,
    `Guiding questions shown by the pacing rule: ${t.shown}`,
    `Guiding questions the student asked for: ${t.requested}`,
    `Active work time: ${mins} min ${secs} s`,
    ...(replays.length ? ["", "How the student worked (statuses and timing only, no problem text):", ...replays.flatMap((r, i) => replayLines(r, `Problem ${i + 1}`)), ""] : []),
    "Self-reported by the student's browser. Contains no names, problems or answers, and is not a grade.",
  ].join("\n");
}

/** Time between two actions counts as work only up to this long; longer gaps are treated as away. */
export const IDLE_CAP_MS = 60_000;
export const addActive = (total: number, last: number | null, now: number): number => total + (last === null ? 0 : Math.min(IDLE_CAP_MS, Math.max(0, now - last)));
