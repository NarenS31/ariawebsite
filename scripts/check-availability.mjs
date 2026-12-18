// The forms ask GET /api/join, /api/activity and /api/keys whether they can save before a visitor starts.
// Checks the real route handlers: { available } only, never cached, false without DATABASE_URL, true with it,
// and the POST reply without a database still uses the same shared message.
import assert from "node:assert/strict";
import { register } from "node:module";

// Resolve the "@/..." path alias (tsconfig) the routes use, plus extensionless relative .ts imports.
register("data:text/javascript," + encodeURIComponent(`
  const root = ${JSON.stringify(new URL("../", import.meta.url).href)};
  export async function resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) spec = root + spec.slice(2);
    try { return await next(spec, ctx); }
    catch (e) { if (/^(\\.|file:)/.test(spec) && !/\\.\\w+$/.test(spec)) return next(spec + ".ts", ctx); throw e; }
  }`));

const { JOIN_UNAVAILABLE, ACTIVITY_UNAVAILABLE, KEYS_UNAVAILABLE } = await import("../src/availability.ts");
const join = await import("../app/api/join/route.ts");
const activity = await import("../app/api/activity/route.ts");
const keys = await import("../app/api/keys/route.ts");

async function check(route, name, expected) {
  const res = await route.GET();
  assert.equal(res.status, 200, name);
  assert.equal(res.headers.get("cache-control"), "no-store", name);
  const body = await res.json();
  assert.deepEqual(body, { available: expected }, `${name}: expected { available: ${expected} }, got ${JSON.stringify(body)}`);
}

const saved = { url: process.env.DATABASE_URL, store: process.env.API_KEYS_STORE, env: process.env.NODE_ENV };
try {
  delete process.env.DATABASE_URL;
  process.env.API_KEYS_STORE = "db";
  await check(join, "join without DATABASE_URL", false);
  await check(activity, "activity without DATABASE_URL", false);
  await check(keys, "keys (db store) without DATABASE_URL", false);
  process.env.API_KEYS_STORE = "file";
  await check(keys, "keys (file store) without DATABASE_URL", true);

  process.env.DATABASE_URL = "postgres://user:secret@example.invalid/db";
  process.env.API_KEYS_STORE = "db";
  await check(join, "join with DATABASE_URL", true);
  await check(activity, "activity with DATABASE_URL", true);
  await check(keys, "keys (db store) with DATABASE_URL", true);
  for (const r of [join, activity, keys]) assert.ok(!(await (await r.GET()).text()).includes("secret"), "no config value in the reply");
  assert.match((await keys.GET()).headers.get("access-control-allow-methods"), /GET/);

  // POST behaviour unchanged: a valid sign-up without a database still gets the shared message.
  delete process.env.DATABASE_URL;
  const signup = { firstName: "A", lastName: "B", affiliation: "C", email: "a@b.co", interest: "D", consent: true, elapsedMs: 5000 };
  const res = await join.POST(new Request("http://x/api/join", { method: "POST", body: JSON.stringify(signup) }));
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: JOIN_UNAVAILABLE });
  const { demoMoments } = await import("../src/demoMoments.ts");
  const share = { sessionId: "123e4567-e89b-42d3-a456-426614174000", answers: demoMoments.map((m) => ({ moment: m.id, choice: "step_in" })), consent: true, elapsedMs: 30000 };
  const res2 = await activity.POST(new Request("http://x/api/activity", { method: "POST", body: JSON.stringify(share) }));
  assert.equal(res2.status, 503);
  assert.deepEqual(await res2.json(), { error: ACTIVITY_UNAVAILABLE });
  assert.ok(KEYS_UNAVAILABLE);
} finally {
  for (const [k, v] of [["DATABASE_URL", saved.url], ["API_KEYS_STORE", saved.store]]) v === undefined ? delete process.env[k] : (process.env[k] = v);
}
console.log("availability OK");
