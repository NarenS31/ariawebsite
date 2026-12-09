// Server only. One short call per request. Anthropic through the official SDK; OpenAI over HTTPS. Any failure returns null and the caller falls back.
import Anthropic from "@anthropic-ai/sdk";
import { OUTPUT_SCHEMA, parseModelReply, SYSTEM_PROMPT, userPrompt, type ImageUrl, type ModelReply } from "./core";
import type { Stage } from "./ladder";

/** Images exist only in this request's memory: they are passed to the provider and dropped. Nothing here writes or logs them. */
export type Images = { problem: ImageUrl | null; work: ImageUrl | null };
const list = (im: Images): ImageUrl[] => [im.problem, im.work].filter((x): x is ImageUrl => !!x);
const split = (url: ImageUrl) => {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(url)!;
  return { media_type: m[1] as "image/png" | "image/jpeg" | "image/webp", data: m[2] };
};

export type Provider = "anthropic" | "openai";
export function provider(): Provider | null {
  const forced = process.env.PRACTICE_PROVIDER;
  if (forced === "none") return null;
  if (forced !== "openai" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (forced !== "anthropic" && process.env.OPENAI_API_KEY) return "openai";
  return null;
}

async function anthropic(user: string, im: Images): Promise<ModelReply | null> {
  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
  const model = process.env.PRACTICE_ANTHROPIC_MODEL || "claude-haiku-5-5";
  const r = await client.beta.messages.create({
    model,
    max_tokens: 4000,
    ...(model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }), // Haiku has no server-side fallback
    output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: [...list(im).map((u) => ({ type: "image" as const, source: { type: "base64" as const, ...split(u) } })), { type: "text" as const, text: user }] }],
  });
  if (r.stop_reason !== "end_turn") return null;
  return parseModelReply(r.content.map((b) => (b.type === "text" ? b.text : "")).join(""));
}

async function openai(user: string, im: Images): Promise<ModelReply | null> {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(20_000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.PRACTICE_OPENAI_MODEL || "gpt-4o-mini",
      max_completion_tokens: 600,
      response_format: { type: "json_schema", json_schema: { name: "practice_reply", strict: true, schema: OUTPUT_SCHEMA } },
      messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: [...list(im).map((u) => ({ type: "image_url", image_url: { url: u, detail: "low" } })), { type: "text", text: user }] }],
    }),
  });
  if (!r.ok) return null;
  return parseModelReply((await r.json()).choices?.[0]?.message?.content ?? "");
}

export async function askModel(problem: string, attempt: string, im: Images = { problem: null, work: null }, ctx: { stage?: Stage; steps?: string[] } = {}): Promise<ModelReply | null> {
  const p = provider();
  if (!p) return null;
  try {
    return await (p === "anthropic" ? anthropic : openai)(userPrompt(problem, attempt, { problem: !!im.problem, work: !!im.work }, ctx), im);
  } catch {
    return null; // never log request contents
  }
}
