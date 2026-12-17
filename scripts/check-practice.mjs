import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cleanProblems, decodeSet, encodeSet, newRoomCode, receipt, roomUrl, ROOM_RE, addActive } from "../src/practice/room.ts";
import { bankResult, fallbackQuestion, pace, parseModelReply, parseRequest, safeQuestion, safeExample, userPrompt, parseImage, prettyMath, MAX_IMAGE_CHARS, SYSTEM_PROMPT } from "../src/practice/core.ts";

const bank = JSON.parse(readFileSync(new URL("../src/study/problems.json", import.meta.url)));
assert.equal(bank.length, 30);

// rooms
for (let i = 0; i < 200; i++) assert.match(newRoomCode(), ROOM_RE);
const set = { problems: ["Solve: x² = 4", "  ", "Differentiate sin(x)"], allowPaste: false };
assert.deepEqual(decodeSet("#set=" + encodeSet(set)), { problems: ["Solve: x² = 4", "Differentiate sin(x)"], allowPaste: false });
assert.equal(decodeSet("#set=!!!"), null);
assert.equal(decodeSet("#set=AAAA"), null);
assert.equal(cleanProblems(Array(50).fill("a".repeat(900))).length, 20);
assert.equal(roomUrl("https://aria-learning.org", "ABC234", null), "https://aria-learning.org/practice?room=ABC234");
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
assert.ok(safeQuestion("What happens to the 7 when you move it across the equals sign?", P, A));   // natural phrasing is fine; "equals" only matters as a claim
assert.equal(safeQuestion("What does 2x equals here?", P, A), false);
assert.ok(safeQuestion("What operation would undo the 7 that is added to 2x?", P, A));
for (const leak of ["The answer is 4, can you see why?", "Did you try x = 4?", "Is 8 what remains after subtracting?", "Can you get four from this?",
  "Subtract first. Then what do you get?", "What is next? And after that?", "Divide both sides now."]) assert.equal(safeQuestion(leak, P, A), false, leak);
for (let i = 0; i < 5; i++) assert.ok(safeQuestion(fallbackQuestion(i), "", ""), fallbackQuestion(i));
assert.deepEqual(parseModelReply('{"verdict":"wrong","question":"Why?"}'), { verdict: "wrong", question: "Why?", example: "", seen: [] });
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


// images: validated data URLs only, optional, and a problem may be an image with no text
import { fitWithin, imageProblem } from "../src/practice/image.ts";
const px = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
assert.equal(parseImage(undefined), null);
assert.equal(parseImage(px), px);
for (const bad of ["data:image/svg+xml;base64,AAAA", "data:image/png;base64,", "http://x/y.png", "data:image/png;base64,AA AA", 5, "data:image/png;base64," + "A".repeat(MAX_IMAGE_CHARS)]) assert.equal(parseImage(bad), "bad");
const imgBase = { ...base, problemId: null, problem: "", attempt: "" };
assert.equal(typeof parseRequest(imgBase, bank), "string");                                   // nothing at all
assert.equal(parseRequest({ ...imgBase, problemImage: px, attempt: "x = 2" }, bank).problemImage, px);  // image-only problem
assert.equal(parseRequest({ ...imgBase, problemImage: px, workImage: px }, bank).workImage, px);        // work photo alone is an attempt
assert.equal(parseRequest({ ...imgBase, problem: "Solve x + 1 = 3" , attempt: "" }, bank), "attempt");
assert.equal(parseRequest({ ...imgBase, problemImage: "nope", attempt: "x" }, bank), "problemImage");
assert.equal(parseRequest({ ...imgBase, problemImage: px, attempt: "x", action: "ask" }, bank).action, "ask");
assert.deepEqual(fitWithin(4000, 2000), { width: 1280, height: 640 });
assert.deepEqual(fitWithin(800, 600), { width: 800, height: 600 });
assert.equal(imageProblem({ type: "image/gif", size: 10 }) !== null, true);
assert.equal(imageProblem({ type: "image/png", size: 4 * 1024 * 1024 + 1 }) !== null, true);
assert.equal(imageProblem({ type: "image/webp", size: 1000 }), null);
// with an image, the typed text cannot vouch for any digit, so any digit in the question is rejected
assert.equal(safeQuestion("What does the 7 in your second line come from?", "", "", true), false);
assert.ok(safeQuestion("Does Step 2 follow from Step 1?", "", "", true));      // step references are not values
assert.ok(safeQuestion("What does the constant in your second line come from?", "", "", true));
assert.ok(userPrompt("", "", { problem: true, work: true }).includes("Images attached, in order: the problem, then the student's handwritten work."));
for (const phrase of ["Read the uploaded problem and any student work shown", "NEVER solve the problem or reveal the next algebraic step", "ask ONE concise guiding question"]) assert.ok(SYSTEM_PROMPT.includes(phrase), phrase);
assert.equal(prettyMath("x^2 + y^-1 <= sqrt(4) != 3*x"), "x² + y⁻¹ ≤ √(4) ≠ 3 × x");
// images are processed in memory only: the tutor route and model client never touch the filesystem or the stats store with them
for (const f of ["../app/api/tutor/route.ts", "../src/practice/llm.ts"]) {
  const src = readFileSync(new URL(f, import.meta.url), "utf8");
  assert.ok(!/from "(node:)?fs|writeFile|console\.(log|error|info)/.test(src), f);
}

// four-stage ladder
import { stageFor, stageForAsk, STAGE_RULES } from "../src/practice/ladder.ts";
import { buildReplay, fmtDuration, replayLines } from "../src/practice/replay.ts";
import { entryFrom, nudgesIn, stallsIn } from "../src/practice/ledger.ts";
import { richParts, toTex } from "../src/practice/tex.ts";
import katex from "katex";
const o = { fails: 1, speak: false, risk: 0.2, tau: 0.57, nudges: 0 };
assert.equal(stageFor(o), 1);                                          // quiet gate, first wrong try
assert.equal(stageFor({ ...o, speak: true }), 2);                      // outside the window or a repeat: first nudge names the rule
assert.equal(stageFor({ ...o, speak: true, risk: 0.8 }), 3);           // high risk goes straight to a line check
assert.equal(stageFor({ ...o, fails: 2 }), 2);                         // second failure overrides the hold
assert.equal(stageFor({ ...o, fails: 2, nudges: 1 }), 3);
assert.equal(stageFor({ ...o, fails: 3, nudges: 2 }), 4);
assert.equal(stageFor({ ...o, fails: 3, risk: 0.01 }), 4);             // persistent stall beats a low risk score
assert.deepEqual([stageForAsk(0, 0), stageForAsk(0, 1), stageForAsk(0, 2), stageForAsk(3, 0)], [2, 3, 4, 4]);
for (const k of [2, 3, 4]) { assert.ok(STAGE_RULES[k]); assert.ok(fallbackQuestion(k, k) && safeQuestion(fallbackQuestion(0, k), "", "", false, { noDigits: k !== 3 })); }
// the ladder never repeats a scripted line on consecutive turns of a stage
for (const k of [2, 3]) assert.notEqual(fallbackQuestion(0, k), fallbackQuestion(1, k));
assert.ok(userPrompt("p", "a", {}, { stage: 4, steps: ["x = 1"] }).includes("Stage 4, twin example") && userPrompt("p", "a", {}, { stage: 3, steps: ["x = 1"] }).includes("Step 1: x = 1"));
assert.equal(userPrompt("p", "a", {}, { stage: 1 }).includes("Stage"), false);
// requests carry the ladder counters and prior steps
assert.equal(parseRequest({ ...base, stalls: 2, nudges: 1, steps: ["x = 1"] }, bank).stalls, 2);
for (const bad of [{ stalls: -1 }, { nudges: 51 }, { stalls: 1.5 }, { steps: "x" }, { steps: Array(13).fill("x") }]) assert.equal(typeof parseRequest({ ...base, ...bad }, bank), "string");
// twin examples: different numbers only, never the student's problem
const PR = "Solve for x: 3(x - 4) = 2x + 5";
assert.ok(safeExample("Solve 6(y - 7) = 8y + 9: expand to 6y - 42 = 8y + 9, then collect the y terms.", PR, []));
assert.equal(safeExample("Solve 3(y - 5) = 2y + 6: expand first, then collect terms.", PR, []), false);   // reuses 3, 2 and 5
assert.equal(safeExample("Solve 6(y - 7) = 8y + 9: expand first, then collect.", "see image", ["9"]), false);              // 9 is in the image
assert.equal(safeExample("Short", PR, []), false);
assert.equal(safeExample(`Here is ${PR.toLowerCase()} again, solved.`, PR, []), false);
// ledger helpers and replay
const row = (kind, status, stage, extra = {}) => entryFrom({ kind, stage, message: "m", risk: 0.3, tau: 0.57 }, { ask: false, text: "x", ms: 4000, n: 1, ...extra });
const E = [row("held", 0, 1), row("held", 0, 1), row("right", 0, 0)];
assert.deepEqual(E.map((e) => e.status), ["check", "check", "valid"]);
assert.equal(stallsIn(E.slice(0, 2)), 2); assert.equal(stallsIn(E), 0);
assert.equal(nudgesIn([...E, row("question", 0, 3)]), 1);
const recs = [
  { kind: "step", n: 1, status: "check", stage: 1, ms: 30000 }, { kind: "step", n: 2, status: "valid", stage: 0, ms: 20000 },   // self-correction, no hint
  { kind: "step", n: 3, status: "check", stage: 2, ms: 10000 }, { kind: "hint", n: 3, status: "next", stage: 3, ms: 5000 }, { kind: "step", n: 4, status: "valid", stage: 0, ms: 1000 },
];
const rp = buildReplay(recs);
assert.deepEqual([rp.thinkingMs, rp.selfCorrections, rp.held, rp.hintsRequested, rp.interventionAt], [66000, 1, 1, 1, 3]);   // step 4 follows a hinted wrong step: not a self-correction
// durations round to whole seconds before splitting, so the seconds never read 60
assert.deepEqual([0, 400, 59_400, 59_600, 66_000, 119_600, 179_499].map(fmtDuration), ["0 s", "0 s", "59 s", "1 min 0 s", "1 min 6 s", "2 min 0 s", "2 min 59 s"]);
const lines = replayLines(rp, "Problem 1").join("\n");
assert.ok(lines.includes("thinking time 1 min 6 s") && lines.includes("First intervention: at Step 3") && lines.includes("Step 1: Check Sign or Algebra · held"));
const rc = receipt({ room: null, attempted: 1, held: 1, shown: 0, requested: 1, activeMs: 66000 }, "2026-12-09", [rp]);
assert.ok(rc.includes("Self-corrections without a hint: 1") && rc.includes("How the student worked") && !rc.includes("x = 1"));
// KaTeX input
assert.equal(toTex("(x+1)/(x-1)"), "\\frac{x+1}{x-1}"); assert.equal(toTex("sqrt(x^2+1)"), "\\sqrt{x^{2}+1}"); assert.equal(toTex("m/s"), "m/s");
assert.deepEqual(richParts("Solve for x: 3(x - 4) = 2x + 5"), [{ math: false, text: "Solve for x: " }, { math: true, text: "3(x - 4) = 2x + 5" }]);
assert.deepEqual(richParts("Compare Step 2 with Step 3?"), [{ math: false, text: "Compare Step 2 with Step 3?" }]);
assert.deepEqual(richParts("A ball is thrown at 12 m/s."), [{ math: false, text: "A ball is thrown at " }, { math: true, text: "12 m/s" }, { math: false, text: "." }]);
// "Expand (x + 3)^2" is one math run, so KaTeX spaces the "+" as addition: "(x + 3)²", not "(x +3)²".
assert.deepEqual(richParts("Expand (x + 3)^2"), [{ math: false, text: "Expand " }, { math: true, text: "(x + 3)^2" }]);
assert.equal(toTex("(x + 3)^2"), "(x + 3)^{2}");
{
  const html = katex.renderToString(toTex(richParts("Expand (x + 3)^2")[1].text), { output: "html" });
  assert.match(html, /<span class="mbin">\+<\/span>/, "the + in (x + 3)^2 must render as a binary operator");
}
assert.deepEqual(richParts("Expand (x - 3)^2"), [{ math: false, text: "Expand " }, { math: true, text: "(x - 3)^2" }]);
assert.deepEqual(richParts("Solve x - 3 = 0"), [{ math: false, text: "Solve " }, { math: true, text: "x - 3 = 0" }]);
assert.deepEqual(richParts("(a note) about 3 apples"), [{ math: false, text: "(a note) about " }, { math: true, text: "3" }, { math: false, text: " apples" }]);


// tuned guard: natural, encouraging phrasing passes; reveals and instructions still fail
const Q = (q, p = P, a = A, img = false, o = {}) => safeQuestion(q, p, a, img, o);
assert.ok(Q("Nice start. Which property lets you rewrite the part in brackets?", P, A, false, { noDigits: true }));
assert.ok(Q("Good thinking. Does the sign in Step 2 match the sign in Step 1?", "", "", true));
assert.ok(Q("You wrote 2x = 8. Does that follow from the line above it?", P, "2x = 8"));          // quotes the student's own line
assert.equal(Q("You wrote x = 4. Does that follow from the line above it?", P, "x = 11"), false);   // states a new equation
assert.equal(Q("Nice try. Subtract the 7 first. What do you get?", P, A), false);
assert.equal(Q("Almost there. Is the final answer what you expected?", P, A), false);
assert.equal(Q("Good effort. What is the answer to your equation after you collect terms?", P, A), false);
assert.equal(Q("Great job. Great job. Great job?", P, A), false);                                    // more than one lead-in
assert.ok(Q("What do both sides of the equation have in common after your last move?", P, A, false, { noDigits: true }));   // "both" is not a quantity
assert.equal(Q("Can you add three to both sides?", P, A), false);
assert.equal(safeExample("Solve 6y + 8 = 62.\nSubtract 8: 6y = 54, so y = 9.", PR, []), true);
assert.equal(safeExample("a\nb\nc\nd\ne\nf plus more text to be long enough", PR, []), false);
import { CLOSING } from "../src/practice/ladder.ts";
assert.equal(CLOSING, "Now try applying that same pattern to your step.");
for (const k of [2, 3, 4]) assert.ok(STAGE_RULES[k].length > 100);
assert.ok(STAGE_RULES[4].includes("exactly two short lines") && STAGE_RULES[2].includes("property or theorem") && STAGE_RULES[3].includes("Step N"));
// challenge links: built-in problem id and three counts only
import { challengeText, challengeUrl, decodeChallenge, encodeChallenge, fromReplay } from "../src/practice/challenge.ts";
const ids = bank.map((b) => b.id);
const ch = fromReplay(rp, "alg-02", true);
assert.deepEqual(ch, { p: "alg-02", steps: 4, hints: 2, fixes: 1, solved: true });
assert.deepEqual(decodeChallenge(encodeChallenge(ch), ids), ch);
assert.equal(challengeText({ p: null, steps: 3, hints: 0, fixes: 1, solved: true }), "Solved in 3 steps • 0 hints needed • 1 self-correction");
assert.equal(challengeText({ p: null, steps: 1, hints: 1, fixes: 0, solved: false }), "Worked 1 step • 1 hint needed • 0 self-corrections");
assert.ok(challengeUrl("https://aria-learning.org", ch).startsWith("https://aria-learning.org/practice?challenge="));
assert.equal(decodeChallenge(encodeChallenge({ ...ch, p: "nope" }), ids), null);
assert.equal(decodeChallenge("!!!", ids), null); assert.equal(decodeChallenge(null, ids), null);
assert.equal(decodeChallenge(btoa(JSON.stringify({ p: null, s: 9999, h: -1, f: "x", d: 1 })).replace(/=+$/, ""), ids).steps, 99);
assert.ok(!atob(encodeChallenge(ch).replace(/-/g, "+").replace(/_/g, "/")).includes("x ="));         // no student text can ride along

console.log("practice OK");
