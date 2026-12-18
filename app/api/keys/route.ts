import { displayPrefix, generateKey, hashKey, WindowLimiter } from "@/src/api/keys-core";
import { insertKey, issuedLastHour, keysAvailable } from "@/src/api/keys-store";
import { availabilityResponse, KEYS_UNAVAILABLE } from "@/src/availability";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const reply = (body: object, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { ...CORS, ...extra } });
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PER_CLIENT = new WindowLimiter(5, 3600_000);   // 5 keys per client per hour, per server instance
const GLOBAL_PER_HOUR = 200;                          // across all instances (counted in the database)

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

/** { available } only: is a key store configured? Writes nothing, counts nothing. */
export function GET() {
  return availabilityResponse(keysAvailable(), CORS);
}

/** Body (all optional): { label?: string (<=80), email?: string }. Returns the key once; only its SHA-256 is stored. No login, no PII required. */
export async function POST(request: Request) {
  // The client address is used only as an in-memory rate-limit key. It is never stored or logged.
  const client = (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!PER_CLIENT.allow(client)) return reply({ error: "Too many keys requested from this address. Try again in an hour." }, 429, { "Retry-After": "3600" });

  let body: Record<string, unknown> = {};
  const raw = await request.text();
  if (raw.length > 2000) return reply({ error: "Request too large." }, 413);
  if (raw.trim()) {
    try { body = JSON.parse(raw); } catch { return reply({ error: "Send JSON or nothing." }, 400); }
  }
  const label = typeof body.label === "string" ? body.label.trim().slice(0, 81) : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (label.length > 80) return reply({ error: "label must be 80 characters or fewer." }, 400);
  if (email && (email.length > 254 || !EMAIL.test(email))) return reply({ error: "email is optional, but if given it must be valid." }, 400);

  try {
    if ((await issuedLastHour()) >= GLOBAL_PER_HOUR) return reply({ error: "Key issuing is busy. Try again later." }, 429, { "Retry-After": "600" });
    const key = generateKey();
    await insertKey({ key_hash: hashKey(key), key_prefix: displayPrefix(key), label: label || null, email: email || null });
    return reply({ key, prefix: displayPrefix(key), note: "Shown once. Only a hash is stored. Send it as 'Authorization: Bearer <key>' to /api/pace." }, 201, { "Cache-Control": "no-store" });
  } catch {
    return reply({ error: KEYS_UNAVAILABLE }, 503);
  }
}
