import { saveEvent, studyEnabled, validateEvent } from "@/src/study/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 4000;
const json = (body: object, status = 200) => Response.json(body, { status });

export async function POST(request: Request) {
  if (!studyEnabled()) return json({ error: "The study is not open." }, 404);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "Request too large." }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);
  const ev = validateEvent(body);
  if (typeof ev === "string") return json({ error: `Invalid field: ${ev}.` }, 400);
  try {
    const stored = await saveEvent(ev);
    return json({ ok: true, stored });
  } catch {
    return json({ error: "Could not save." }, 503);
  }
}
