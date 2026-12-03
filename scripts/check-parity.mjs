// Verifies the TypeScript policy against the Python SDK's golden vectors (all sequences, all profiles, exact decisions, risk within tolerance).
// Run: node scripts/check-parity.mjs   (Node 22.6+ runs the .ts sources directly)
import { readFileSync } from "node:fs";
import { shouldIntervene, immediateBaseline, PROFILES } from "../src/pace/policy.ts";
import { FROZEN } from "../src/pace/frozen.ts";

const gold = JSON.parse(readFileSync(new URL("../src/pace/golden/pace_golden_v1.json", import.meta.url), "utf8"));
if (gold.config_sha256 !== FROZEN.content_sha256) {
  console.error(`golden vectors were made for config ${gold.config_sha256.slice(0, 12)}, but frozen.ts is ${FROZEN.content_sha256.slice(0, 12)}`);
  process.exit(1);
}
let checks = 0;
const bad = [];
for (const c of gold.cases) {
  for (const p of PROFILES) {
    const want = c.profiles[p];
    const got = shouldIntervene(c.obs, p);
    const base = immediateBaseline(c.obs, p);
    checks++;
    const ok =
      Math.abs(got.risk - want.risk) <= gold.tolerance &&
      got.speak === want.speak && got.reason === want.reason && got.inWindow === want.in_window &&
      got.framing === want.framing && base.speak === want.immediate_speak;
    if (!ok) bad.push(`${c.obs.join("")} ${p}: got ${got.speak}/${got.reason}/${got.risk} want ${want.speak}/${want.reason}/${want.risk}`);
  }
}
if (bad.length) {
  console.error(`PARITY FAILED on ${bad.length} of ${checks} cases:\n` + bad.slice(0, 10).join("\n"));
  process.exit(1);
}
console.log(`parity OK: ${gold.cases.length} sequences x ${PROFILES.length} profiles = ${checks} decisions match the Python SDK (tolerance ${gold.tolerance})`);
