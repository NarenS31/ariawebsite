import { shouldIntervene, immediateBaseline, PROFILES, type Profile } from "@/src/pace/policy";
import { FROZEN } from "@/src/pace/frozen";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_OBS = 200;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const reply = (body: object, status = 200) => Response.json(body, { status, headers: CORS });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

/** Stateless: nothing is stored. Body: { profile?: "quiet"|"balanced"|"supportive", observations: (0|1)[], baseline?: boolean }. */
export async function POST(request: Request) {
  let body: { profile?: unknown; observations?: unknown; baseline?: unknown };
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Send JSON." }, 400);
  }
  const profile = (body.profile ?? "quiet") as Profile;
  if (!PROFILES.includes(profile)) return reply({ error: `profile must be one of ${PROFILES.join(", ")}.` }, 400);
  const obs = body.observations;
  if (!Array.isArray(obs) || obs.length === 0 || obs.length > MAX_OBS || !obs.every((x) => x === 0 || x === 1)) {
    return reply({ error: `observations must be 1 to ${MAX_OBS} values, each 0 (verified wrong) or 1 (verified right).` }, 400);
  }
  const d = body.baseline === true ? immediateBaseline(obs as number[], profile) : shouldIntervene(obs as number[], profile);
  return reply({
    speak: d.speak, reason: d.reason, risk: d.risk, tau: d.tau, framing: d.framing, n_obs: d.nObs, in_window: d.inWindow, profile: d.profile,
    config_sha256: FROZEN.content_sha256,
    note: "Offline log-replay policy. It makes no claim about learning or classroom effectiveness.",
  });
}
