import { WindowLimiter } from "@/src/api/keys-core";
import { bankResult, CUES, fallbackQuestion, pace, parseRequest, safeExample, safeQuestion, type Correctness, type ModelReply } from "@/src/practice/core";
import { CLOSING, stageFor, stageForAsk, STAGE_NAME } from "@/src/practice/ladder";
import { askModel, provider } from "@/src/practice/llm";
import { bump, reserveModelCall } from "@/src/practice/stats";
import bankJson from "@/src/study/problems.json";
import type { Problem } from "@/src/study/check";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

const BANK = bankJson as Problem[];
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
// In memory, per server instance: speed bumps. The daily model-call cap in the database is the spending limit.
const PER_SESSION = new WindowLimiter(60, 3600_000);
const PER_CLIENT = new WindowLimiter(400, 3600_000);   // generous: a whole classroom can share one address
const IMAGE_TURNS = new WindowLimiter(30, 3600_000);   // image turns cost more, so they get a tighter session limit
const NEW_SESSIONS = new WindowLimiter(120, 3600_000);

/** { action: "start" } counts a session. { action: "attempt" | "ask", sessionId, problemId | problem, attempt, observations, counted, selfCheck? }.
 *  Problem and attempt text, and any problemImage / workImage (data URLs, in memory for this request only), are never stored or logged here. */
export async function POST(request: Request) {
  // Address used only as an in-memory rate-limit key; never stored.
  const client = (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const raw = await request.text();
  if (raw.length > 3_400_000) return reply({ error: "That is too large. Use a smaller image." }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return reply({ error: "Send JSON." }, 400); }
  if (!body || typeof body !== "object") return reply({ error: "Send JSON." }, 400);

  if (body.action === "start") {
    if (!NEW_SESSIONS.allow(client)) return reply({ error: "Too many new sessions. Try again later." }, 429);
    await bump({ sessions_started: 1 }).catch(() => {});
    return reply({ ok: true, aiAvailable: provider() !== null });
  }

  const req = parseRequest(body, BANK);
  if (typeof req === "string") return reply({ error: `Invalid ${req}.` }, 400);
  const images = { problem: req.problemImage, work: req.workImage };
  const hasImage = !!(images.problem || images.work);
  if (!hasImage && raw.length > 4000) return reply({ error: "That is too long. Shorten the problem or your attempt." }, 413);
  if (hasImage && provider() === null) return reply({ error: "Reading an image needs the AI tutor, which is not connected here. Type the problem instead." }, 503);
  if (hasImage && !IMAGE_TURNS.allow(req.sessionId)) return reply({ error: "That is a lot of images for one session. Try again in a little while." }, 429);
  if (!PER_CLIENT.allow(client) || !PER_SESSION.allow(req.sessionId)) return reply({ error: "You are going faster than this free service allows. Try again in a little while." }, 429);

  // The ladder stage is fixed before the model is called (it shapes the prompt) by assuming this try is wrong; a right verdict simply ignores it.
  const assumed = pace(req, "wrong").decision;
  const stage = req.action === "ask" ? stageForAsk(req.stalls, req.nudges)
    : stageFor({ fails: req.stalls + 1, speak: assumed.speak, risk: assumed.risk ?? 0, tau: assumed.tau ?? 0, nudges: req.nudges });

  let ai: ModelReply | null | undefined;           // undefined = not asked yet; at most one call per request
  const model = async () => {
    if (ai === undefined) ai = provider() && (await reserveModelCall()) ? await askModel(req.problem, req.attempt, images, { stage, steps: req.steps }) : null;
    return ai;
  };
  const question = async () => {
    const s = stage === 1 ? 2 : stage;               // an explicit hint request is never Stage 1
    const m = await model();
    if (m && s === 4 && safeExample(m.example, req.problem, m.seen)) {              // the twin is the model's; the closing line is ours
      return { question: CLOSING, example: m.example, source: "ai" as const, stage: s, stageName: STAGE_NAME[s] };
    }
    if (m && s !== 4 && safeQuestion(m.question, req.problem, req.attempt, hasImage, { noDigits: s === 2, steps: req.steps })) {
      return { question: m.question, source: "ai" as const, stage: s, stageName: STAGE_NAME[s] };
    }
    return { question: fallbackQuestion(req.stalls + req.nudges + req.attempt.length, s), source: "scripted" as const, stage: s, stageName: STAGE_NAME[s] };
  };

  if (req.action === "ask") return reply({ kind: "asked", ...(await question()), observations: req.observations, counted: req.counted });

  let result: Correctness;
  let checkedBy: "answer_key" | "ai" | "self";
  const bank = req.problemId ? BANK.find((p) => p.id === req.problemId)! : null;
  if (bank) {
    const r = bankResult(bank, req.attempt);
    if (r === "unparsed" || r === "partial") return reply({ kind: r, message: CUES[r], observations: req.observations, counted: req.counted });
    result = r; checkedBy = "answer_key";
  } else if (req.selfCheck) {
    result = req.selfCheck; checkedBy = "self";
  } else {
    const m = await model();
    if (!m || m.verdict === "unsure") return reply({ kind: "need_self_check", message: "We could not check this one automatically. Do you think your step is right?", observations: req.observations, counted: req.counted });
    result = m.verdict; checkedBy = "ai";
  }

  const { observations, decision } = pace(req, result);
  const held = result === "wrong" && stage === 1;
  const q = result === "wrong" && !held ? await question() : null;
  await bump({ turns_paced: 1, hints_held: held ? 1 : 0 }).catch(() => {});
  return reply({
    kind: result === "right" ? "right" : held ? "held" : "question",
    ...(held ? { stage: 1, stageName: STAGE_NAME[1] } : {}),
    message: result === "right" ? (checkedBy === "ai" ? CUES.rightAi : CUES.right) : held ? CUES.held : "A question for you:",
    ...(q ?? {}), should_intervene: q ? true : decision.speak, ...(q && !decision.speak ? { escalated: true } : {}), risk: decision.risk, tau: decision.tau, reason: decision.reason, checkedBy, observations, counted: true,
  });
}
