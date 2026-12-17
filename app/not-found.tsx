import type { Metadata } from "next";
import { SitePage } from "@/src/AriaExperience";

export const metadata: Metadata = { title: "Page not found | ARIA", robots: { index: false } };

/** Branded 404: same dark shell as the marketing pages, with the ways back. */
export default function NotFound() {
  return (
    <SitePage theme="dark">
      <section className="sys-wrap notfound">
        <p className="sys-label">404</p>
        <h1 className="sys-h1">This page could not be found.</h1>
        <div className="notfound__go">
          <a className="sys-btn sys-btn--gold" href="/">Go to the home page</a>
          <a className="sys-btn sys-btn--ghost" href="/practice">Paste a problem and practice</a>
          <a className="sys-btn sys-btn--ghost" href="/research">Research</a>
        </div>
      </section>
    </SitePage>
  );
}
