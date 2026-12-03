import { createParticipant, studyEnabled } from "@/src/study/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => Response.json(body, { status });

/** Called once, after the participant clicks through the 18+ consent. Assigns the condition 50/50 on the server. */
export async function POST(request: Request) {
  if (!studyEnabled()) return json({ error: "The study is not open." }, 404);
  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (body.consent !== true || body.age18 !== true) return json({ error: "Consent and 18+ confirmation are required." }, 400);
  try {
    return json(await createParticipant());
  } catch {
    return json({ error: "Could not start the study. Please try again later." }, 503);
  }
}
