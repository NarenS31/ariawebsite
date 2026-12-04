import { read } from "@/src/practice/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { sessions_started, turns_paced, hints_held } = await read();
    return Response.json({ sessions_started, turns_paced, hints_held }, { headers: { "Cache-Control": "public, s-maxage=60" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
