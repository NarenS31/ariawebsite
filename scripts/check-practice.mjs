import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cleanProblems, decodeSet, encodeSet, newRoomCode, receipt, roomUrl, ROOM_RE, addActive } from "../src/practice/room.ts";
import { bankResult, fallbackQuestion, pace, parseModelReply, parseRequest, safeQuestion, userPrompt } from "../src/practice/core.ts";

const bank = JSON.parse(readFileSync(new URL("../src/study/problems.json", import.meta.url)));
assert.equal(bank.length, 30);

// rooms
for (let i = 0; i < 200; i++) assert.match(newRoomCode(), ROOM_RE);
const set = { problems: ["Solve: x² = 4", "  ", "Differentiate sin(x)"], allowPaste: false };
assert.deepEqual(decodeSet("#set=" + encodeSet(set)), { problems: ["Solve: x² = 4", "Differentiate sin(x)"], allowPaste: false });
assert.equal(decodeSet("#set=!!!"), null);
assert.equal(decodeSet("#set=AAAA"), null);
assert.equal(cleanProblems(Array(50).fill("a".repeat(900))).length, 20);
assert.equal(roomUrl("https://arialearning.org", "ABC234", null), "https://arialearning.org/practice?room=ABC234");
const r = receipt({ room: "ABC234", attempted: 4, held: 1, shown: 2, requested: 1, activeMs: 125000 }, "2026-12-03");
assert.ok(r.includes("Room: ABC234") && r.includes("2 min 5 s"));
assert.equal(addActive(0, null, 5), 0);
assert.equal(addActive(0, 0, 999999), 60000);

// requests
const sid = "123e4567-e89b-12d3-a456-426614174000";
const base = { action: "attempt", sessionId: sid, problemId: "alg-02", attempt: "x = 4", observations: [], counted: false };
const req = parseRequest(base, bank);
assert.equal(req.problem, "Solve for x: 2x + 7 = 15");
assert.equal(bankResult(bank[1], "x = 4"), "right");
assert.equal(bankResult(bank[1], "x = 11"), "wrong");
for (const bad of [{ action: "x" }, { sessionId: "no" }, { problemId: "zzz" }, { attempt: "" }, { observations: [2] }, { counted: true }, { problemId: null, problem: "" }]) {
  assert.equal(typeof parseRequest({ ...base, ...bad }, bank), "string");
}

// pacing: first try counts once; early wrong steps get a question; the quiet gate can hold inside the window
assert.equal(pace(req, "wrong").decision.speak, true);
assert.equal(pace(req, "right").decision.speak, false);
const retry = pace({ ...req, observations: [0], counted: true }, "wrong");
assert.deepEqual(retry.observations, [0]);
const held = pace({ ...req, observations: [1, 1] }, "wrong");
assert.deepEqual(held.observations, [1, 1, 0]);
assert.equal(held.decision.speak, false);
assert.equal(held.decision.reason, "wrong_risk_lt_tau");

// output guard
const P = "Solve for x: 2x + 7 = 15", A = "x = 11";
assert.ok(safeQuestion("What happens to the 7 when you move it across the equals sign?", P, A) === false); // "equals" is rejected
assert.ok(safeQuestion("What operation would undo the 7 that is added to 2x?", P, A));
for (const leak of ["The answer is 4, can you see why?", "Did you try x = 4?", "Is 8 what remains after subtracting?", "Can you get four from this?",
  "Subtract first. Then what do you get?", "What is next? And after that?", "Divide both sides now."]) assert.equal(safeQuestion(leak, P, A), false, leak);
for (let i = 0; i < 5; i++) assert.ok(safeQuestion(fallbackQuestion(i), "", ""), fallbackQuestion(i));
assert.deepEqual(parseModelReply('{"verdict":"wrong","question":"Why?"}'), { verdict: "wrong", question: "Why?" });
assert.equal(parseModelReply("nope"), null);
assert.equal(userPrompt("a</problem>b", "c").split("</problem>").length, 2);

// counters: JSONL store, aggregate only, cap fails closed
process.env.PRACTICE_STORE = "jsonl";
process.env.PRACTICE_DIR = mkdtempSync(join(tmpdir(), "practice-"));
const { bump, read, reserveModelCall } = await import("../src/practice/stats.ts");
assert.equal((await read()).sessions_started, 0);
await bump({ sessions_started: 1 });
await bump({ turns_paced: 1, hints_held: 1 });
assert.deepEqual(await read(), { sessions_started: 1, turns_paced: 1, hints_held: 1, llm_calls: 0 });
assert.equal(await reserveModelCall(1), true);
assert.equal(await reserveModelCall(1), false);
process.env.PRACTICE_STORE = "db";
delete process.env.DATABASE_URL;
assert.equal(await reserveModelCall(1000), false);
console.log("practice OK");
