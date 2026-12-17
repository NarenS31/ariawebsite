import type { Metadata } from "next";
import { BlurIn } from "@/src/system/BlurIn";
import { PointerLight } from "@/src/system/PointerLight";
import { pixelFontScope } from "@/src/fonts/pixel";

// Internal preview of the 2026-12 design system. Not linked from the site and not indexed.
export const metadata: Metadata = { title: "Design system | ARIA", robots: { index: false, follow: false } };

const SWATCHES = [
  ["Night", "#0E110F", "base, dark pages"],
  ["Paper", "#F3F1EA", "text on dark"],
  ["Gold", "#EFB928", "the hint, primary actions"],
  ["Blue", "#4C8DF0", "evidence, data, links"],
  ["Red", "#F0605A", "a wrong step only"],
];

function Kit({ dark }: { dark: boolean }) {
  return (
    <section data-theme={dark ? "dark" : undefined} style={{ padding: "var(--s-8) 0", background: dark ? undefined : "#fff" }}>
      {dark ? <div className="sys-glow" aria-hidden="true" /> : null}
      <div className="sys-wrap" style={{ display: "grid", gap: "var(--s-6)" }}>
        <p className="sys-label">{dark ? "Dark theme: home, Pace, research, about, team, roadmap" : "Light theme: practice and study"}</p>
        <img src={`/brand/aria-wordmark-${dark ? "dark" : "light"}.svg`} alt="ARIA" width={162} height={48} />
        <BlurIn as="h1" className="sys-h1" text="When should a math tutor step in?" />
        <p className="sys-lead">Lead paragraph at 20px, Geist, with a 38rem measure so lines stay readable.</p>
        <div style={{ display: "flex", gap: "var(--s-2)", flexWrap: "wrap" }}>
          <a className="sys-btn sys-btn--gold" href="#">Primary action</a>
          <a className="sys-btn sys-btn--ghost" href="#">Secondary action</a>
        </div>
        <div style={{ display: "grid", gap: "var(--s-2)", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))" }}>
          {[["Decisions checked", "2250"], ["Problems", "30"], ["Test cases", "206"]].map(([k, v]) => (
            <PointerLight key={k} className={dark ? "sys-glass" : ""}>
              <div style={{ padding: "var(--s-3)", border: dark ? undefined : "1px solid #e2dfd4", borderRadius: "var(--radius-lg)" }}>
                <p className="sys-label" style={{ margin: 0 }}>{k}</p>
                <p className="sys-num" style={{ margin: "var(--s-1) 0 0", fontSize: "3rem", lineHeight: 1 }}>{v}</p>
              </div>
            </PointerLight>
          ))}
        </div>
        <h2 className="sys-h2">Heading two</h2>
        <h3 className="sys-h3">Heading three</h3>
        <p className="sys-label">Mono label, 12px</p>
      </div>
    </section>
  );
}

export default function SystemPage() {
  return (
    <main className={pixelFontScope}>
      <section data-theme="dark" style={{ padding: "var(--s-6) 0" }}>
        <div className="sys-wrap" style={{ display: "grid", gap: "var(--s-2)", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))" }}>
          {SWATCHES.map(([name, hex, use]) => (
            <div key={name} className="sys-glass" style={{ padding: "var(--s-2)" }}>
              <div style={{ height: 64, borderRadius: "var(--radius-sm)", background: hex, border: "1px solid var(--glass-line)" }} />
              <p style={{ margin: "var(--s-1) 0 0", fontWeight: 600 }}>{name}</p>
              <p className="sys-label" style={{ margin: 0 }}>{hex} · {use}</p>
            </div>
          ))}
        </div>
      </section>
      <Kit dark />
      <Kit dark={false} />
    </main>
  );
}
