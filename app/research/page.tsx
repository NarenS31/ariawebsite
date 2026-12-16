import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  IdeasBuildOn,
  Inspiration,
  Limitations,
  PageIntro,
  Research,
  SitePage,
  TestingNext,
} from "@/src/AriaExperience";
import Sandbox from "@/src/sandbox/Sandbox";
import IntegrateSection from "@/src/sandbox/IntegrateSection";

export const metadata: Metadata = {
  title: "Research | ARIA Research Initiative",
  description:
    "ARIA's evidence to date: software checks on synthetic text, an offline replay of real student logs, the limitations of each, and the open questions.",
};

// Drop the PDF at public/papers/aria-cale-aaai.pdf and the download link appears on the next build.
const PAPER_PDF = "/papers/aria-cale-aaai.pdf";

export default function ResearchPage() {
  const hasPdf = existsSync(join(process.cwd(), "public", PAPER_PDF));
  return (
    <SitePage>
      <PageIntro kicker="Research" title="What the evidence shows, and what it does not.">
        Two kinds of result exist so far: development checks on synthetic text, and an offline
        replay of real student logs. Neither is a learning result. Each number below says which
        kind it is, and the limitations section says why each claim is phrased the way it is.
      </PageIntro>
      <aside className="research-product" aria-labelledby="research-product-h">
        <h2 id="research-product-h">The product this research is for</h2>
        <p>
          ARIA&rsquo;s free practice tutor lives at <a href="/practice">/practice</a>. A student pastes or types a math problem, works it one step at a
          time, and gets hints in stages instead of the answer; tutors can share a room link from <a href="/tutor">/tutor</a>. The research below is
          about the timing rule inside that tutor: when to hold a hint back and when to offer one.
        </p>
        <p>
          <a href="/practice">Paste a Problem &amp; Practice →</a>
        </p>
      </aside>
      <section id="paper" style={{ maxWidth: "46rem", margin: "0 auto", padding: "0 1.25rem 2rem" }} aria-labelledby="paper-h">
        <h2 id="paper-h">Paper</h2>
        {/* TODO before deploy, fill in exactly these:
              1. [TITLE]   -> the paper's camera-ready title, below.
              2. [AUTHORS] -> the camera-ready author list, in paper order, below.
              3. The PDF   -> add public/papers/aria-cale-aaai.pdf. This page is static, so the file is
                 checked at build time: the download link replaces "PDF coming soon" on the next build. */}
        <dl className="paper-meta">
          <div>
            <dt>Title</dt>
            <dd>Evaluating Hint Timing from Logs: A Risk-Based Policy and the Limits of Replay</dd>
          </div>
          <div>
            <dt>Authors</dt>
            {/* Confirm the full author list before publishing. */}
            <dd>[AUTHORS]</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>CALE-AI 2027, a workshop at AAAI-27, Montréal, February 23, 2027 (non-archival)</dd>
          </div>
        </dl>
        <p>
          Our paper on ARIA-Pace was accepted at the AAAI CALE-AI Workshop. Acceptance means reviewers judged the work
          suitable for that workshop. It is not a classroom result: the paper rests on the same offline replay and
          synthetic checks described below, and nothing on this site has been shown to improve learning.
        </p>
        <p>Camera-ready version in preparation.</p>
        <p>{hasPdf ? <a href={PAPER_PDF}>Download the paper (PDF)</a> : "PDF coming soon."}</p>
      </section>
      <Research />
      <Limitations />
      {/* Moved from the homepage: the policy replay (with its profile table and the simulated-student audit figure) and the API. */}
      <Sandbox />
      <IntegrateSection />
      <TestingNext />
      <IdeasBuildOn />
      <Inspiration />
    </SitePage>
  );
}
