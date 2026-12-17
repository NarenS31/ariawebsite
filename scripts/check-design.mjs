// Design rules for the 2026-12 system (docs/brand-foundation.md), checked on src/system.css and src/system/:
// no easing that overshoots (no bounce), no text smaller than 12px, and buttons give feedback on press.
import fs from "node:fs";

const css = fs.readFileSync("src/system.css", "utf8");
const problems = [];

for (const m of css.matchAll(/cubic-bezier\(([^)]+)\)/g)) {
  const [, y1, , y2] = m[1].split(",").map(Number);
  if (y1 > 1 || y2 > 1 || y1 < 0 || y2 < 0) problems.push(`overshooting easing: cubic-bezier(${m[1]})`);
}
for (const m of css.matchAll(/font-size:\s*([\d.]+)(px|rem|em)\b/g)) {
  const px = m[2] === "px" ? Number(m[1]) : Number(m[1]) * 16;
  if (px < 12) problems.push(`text below 12px: ${m[0]}`);
}
for (const m of css.matchAll(/--t-[\w-]+:\s*([\d.]+)rem/g)) if (Number(m[1]) * 16 < 12) problems.push(`type token below 12px: ${m[0]}`);
if (!/\.sys-btn:active\s*\{[^}]*transform/.test(css)) problems.push("buttons have no press feedback (.sys-btn:active)");
if (!/prefers-reduced-motion:\s*reduce/.test(css)) problems.push("no reduced-motion block");
if (/(spring|bounce|elastic)/i.test(fs.readdirSync("src/system").map((f) => fs.readFileSync(`src/system/${f}`, "utf8")).join("\n")))
  problems.push("src/system mentions bounce/elastic/spring easing; use critically damped motion");

if (problems.length) {
  console.error("design check FAILED:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("design OK");
