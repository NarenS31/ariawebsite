#!/usr/bin/env node
/**
 * Page smoke + accessibility check against a running production build.
 *
 *   npm run build
 *   npx next start -p 3100 &
 *   npm run check:pages            # BASE_URL defaults to http://localhost:3100
 *
 * For every route × viewport (desktop 1280×900, iPhone 13) × theme (dark, light):
 *   - HTTP status is 200 (404 for the not-found probe)
 *   - no uncaught page errors and no console errors
 *   - no horizontal overflow (documentElement.scrollWidth <= innerWidth)
 *   - axe-core reports 0 violations (all rules except color-contrast-enhanced)
 * Prints a summary and exits non-zero on any failure.
 */
import { createRequire } from "node:module";
import { chromium, devices } from "playwright";

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve("axe-core/axe.min.js");

const BASE_URL = (process.env.BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const NOT_FOUND = "/this-page-does-not-exist-ci-check";

const ROUTES = [
  "/", "/pace", "/about", "/team", "/roadmap", "/method", "/methodology", "/updates",
  "/research", "/research/paper", "/research/results", "/research/limitations",
  "/research/try", "/research/api", "/research/background",
  "/practice", "/tutor", "/privacy", "/researchers", "/activity",
  "/join", "/participate", "/students", "/collaborate",
  NOT_FOUND,
];

const VIEWPORTS = [
  { name: "desktop", options: { viewport: { width: 1280, height: 900 } } },
  { name: "iphone13", options: { ...devices["iPhone 13"] } },
];
const THEMES = ["dark", "light"];

const only = process.env.ROUTES ? process.env.ROUTES.split(",").map((s) => s.trim()) : null;
const routes = only ? ROUTES.filter((r) => only.includes(r)) : ROUTES;

async function checkPage(context, route, label) {
  const problems = [];
  const page = await context.newPage();
  page.on("pageerror", (err) => problems.push(`page error: ${err.message.split("\n")[0]}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    // The 404 probe's own document request is expected to log a resource 404.
    if (route === NOT_FOUND && /status of 404/.test(text)) return;
    problems.push(`console error: ${text.split("\n")[0]}`);
  });

  try {
    const url = BASE_URL + route;
    // First visit sets the theme in localStorage, then reload so the inline theme script picks it up.
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const theme = label.theme;
    await page.evaluate((t) => localStorage.setItem("aria-theme", t), theme);
    const res = await page.reload({ waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});

    const expected = route === NOT_FOUND ? 404 : 200;
    const status = res ? res.status() : 0;
    if (status !== expected) problems.push(`HTTP ${status} (expected ${expected})`);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (overflow.scrollWidth > overflow.innerWidth) {
      problems.push(`horizontal overflow: scrollWidth ${overflow.scrollWidth} > innerWidth ${overflow.innerWidth}`);
    }

    await page.addScriptTag({ path: AXE_PATH });
    const violations = await page.evaluate(async () => {
      // eslint-disable-next-line no-undef
      const result = await axe.run(document, {
        rules: { "color-contrast-enhanced": { enabled: false } },
        resultTypes: ["violations"],
      });
      return result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
        count: v.nodes.length,
      }));
    });
    for (const v of violations) {
      problems.push(
        `axe ${v.id} (${v.impact}, ${v.count} node${v.count === 1 ? "" : "s"}): ${v.help}\n` +
          v.targets.map((t) => `        - ${t}`).join("\n"),
      );
    }
  } catch (err) {
    problems.push(`check crashed: ${err.message.split("\n")[0]}`);
  } finally {
    await page.close();
  }
  return problems;
}

async function main() {
  // Fail fast with a clear message if the server is not up.
  try {
    await fetch(BASE_URL + "/");
  } catch {
    console.error(`check:pages: cannot reach ${BASE_URL}. Build and start the site first:\n  npm run build && npx next start -p 3100`);
    process.exit(2);
  }

  const browser = await chromium.launch();
  const failures = [];
  let total = 0;
  const started = Date.now();

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      const context = await browser.newContext({
        ...vp.options,
        reducedMotion: "reduce",
        colorScheme: theme,
      });
      for (const route of routes) {
        total++;
        const label = { route, viewport: vp.name, theme };
        const problems = await checkPage(context, route, label);
        const tag = `${route} [${vp.name}, ${theme}]`;
        if (problems.length) {
          failures.push({ tag, problems });
          console.log(`✗ ${tag}`);
        } else {
          console.log(`✓ ${tag}`);
        }
      }
      await context.close();
    }
  }
  await browser.close();

  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log("");
  if (failures.length) {
    console.log(`check:pages FAILED — ${failures.length} of ${total} page checks had problems (${secs}s):\n`);
    for (const f of failures) {
      console.log(`  ${f.tag}`);
      for (const p of f.problems) console.log(`    • ${p}`);
    }
    process.exit(1);
  }
  console.log(`check:pages OK — ${total} page checks passed (${routes.length} routes × 2 viewports × 2 themes, ${secs}s)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
