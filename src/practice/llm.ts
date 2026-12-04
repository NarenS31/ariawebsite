// Server only. One short call per request. Anthropic through the official SDK; OpenAI over HTTPS. Any failure returns null and the caller falls back.
import Anthropic from "@anthropic-ai/sdk";
import { OUTPUT_SCHEMA, parseModelReply, SYSTEM_PROMPT, userPrompt, type ModelReply } from "./core";

export type Provider = "anthropic" | "openai";
export function provider(): Provider | null {
  const forced = process.env.PRACTICE_PROVIDER;
  if (forced === "none") return null;
  if (forced !== "openai" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (forced !== "anthropic" && process.env.OPENAI_API_KEY) return "openai";
  return null;
}

async function anthropic(user: string): Promise<ModelReply | null> {
  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
  const model = process.env.PRACTICE_ANTHROPIC_MODEL || "claude-haiku-5-5";
  const r = await client.beta.messages.create({
    model,
    max_tokens: 4000,
    ...(model.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }), // Haiku has no server-side fallback
    output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: user }],
  });
  if (r.stop_reason !== "end_turn") return null;
  return parseModelReply(r.content.map((b) => (b.type === "text" ? b.text : "")).join(""));
}

async function openai(user: string): Promise<ModelReply | null> {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(20_000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.PRACTICE_OPENAI_MODEL || "gpt-4o-mini",
      max_completion_tokens: 600,
      response_format: { type: "json_schema", json_schema: { name: "practice_reply", strict: true, schema: OUTPUT_SCHEMA } },
      messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: user }],
    }),
  });
  if (!r.ok) return null;
  return parseModelReply((await r.json()).choices?.[0]?.message?.content ?? "");
}

export async function askModel(problem: string, attempt: string): Promise<ModelReply | null> {
  const p = provider();
  if (!p) return null;
  try {
    return await (p === "anthropic" ? anthropic : openai)(userPrompt(problem, attempt));
  } catch {
    return null; // never log request contents
  }
}
