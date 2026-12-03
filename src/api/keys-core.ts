// Pure key logic (node:crypto only) so it can be tested without a server.
import { createHash, randomBytes } from "node:crypto";

export const KEY_PREFIX = "aria_live_";
const FORMAT = /^aria_live_[A-Za-z0-9_-]{43}$/;

export function generateKey(): string {
  return KEY_PREFIX + randomBytes(32).toString("base64url");
}
export const hashKey = (key: string): string => createHash("sha256").update(key).digest("hex");
export const isWellFormed = (key: unknown): key is string => typeof key === "string" && FORMAT.test(key);
export const displayPrefix = (key: string): string => key.slice(0, KEY_PREFIX.length + 4);

export function bearer(header: string | null): { present: boolean; key: string | null } {
  if (!header) return { present: false, key: null };
  const m = /^Bearer\s+(\S+)$/i.exec(header.trim());
  return { present: true, key: m && isWellFormed(m[1]) ? m[1] : null };
}

/** In-memory sliding window. Per server instance only (serverless can run several), so it is a speed bump, not the whole defence. */
export class WindowLimiter {
  private hits = new Map<string, number[]>();
  private max: number;
  private windowMs: number;
  constructor(max: number, windowMs: number) { this.max = max; this.windowMs = windowMs; }
  allow(id: string, now = Date.now()): boolean {
    const recent = (this.hits.get(id) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.max) { this.hits.set(id, recent); return false; }
    recent.push(now);
    this.hits.set(id, recent);
    if (this.hits.size > 5000) this.hits.clear();
    return true;
  }
}
