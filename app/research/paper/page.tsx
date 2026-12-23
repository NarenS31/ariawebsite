import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = shareMeta("/research/paper", "Paper | ARIA Research Initiative", "The ARIA-Pace paper: Evaluating Hint Timing from Logs, CALE-AI 2027 (AAAI-27 workshop, non-archival).");

// Drop the PDF at public/papers/aria-cale-aaai.pdf and the download link appears on the next build.
const PAPER_PDF = "/papers/aria-cale-aaai.pdf";

export default function Page() {
  const hasPdf = existsSync(join(process.cwd(), "public", PAPER_PDF));
  return (
    <ResearchShell active="paper">
      <section id="paper" className="rpaper" aria-labelledby="paper-h">
        <h1 id="paper-h">Paper</h1>
        {/* TODO before deploy: add the PDF at public/papers/aria-cale-aaai.pdf. This page is static, so the file is
              checked at build time: the download link replaces "PDF coming soon" on the next build. */}
        <dl className="paper-meta">
          <div>
            <dt>Title</dt>
            <dd>Evaluating Hint Timing from Logs: A Risk-Based Policy and the Limits of Replay</dd>
          </div>
          <div>
            <dt>Authors</dt>
            {/* Paper order, as confirmed by the authors on 2026-12-16. */}
            <dd>Karthikeya Malireddy and Naren Saravanan</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>CALE-AI 2027, a workshop at AAAI-27, Montréal, February 23, 2027 (non-archival)</dd>
          </div>
        </dl>
        <p>
          Our paper on ARIA-Pace was accepted at CALE-AI 2027, a workshop at AAAI-27. Acceptance means reviewers judged the work
          suitable for that workshop. It is not a classroom result: the paper rests on the same offline replay and
          synthetic checks described below, and nothing on this site has been shown to improve learning.
        </p>
        <p>Camera-ready version in preparation.</p>
        <p>{hasPdf ? <a href={PAPER_PDF}>Download the paper (PDF)</a> : "PDF coming soon."}</p>
      </section>

      <ResearchNext href="/research/results" label="Results" />
    </ResearchShell>
  );
}
