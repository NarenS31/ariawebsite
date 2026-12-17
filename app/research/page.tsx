import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { PageIntro, Research } from "@/src/AriaExperience";
import { LegacyHash } from "@/src/research/LegacyHash";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = shareMeta("/research", "Research | ARIA Research Initiative", "ARIA's evidence to date, in short: what has been measured, the paper, the limitations, and where to try the policy.");

export default function Page() {
  return (
    <ResearchShell active="">
      <LegacyHash />
      <PageIntro kicker="Research" title="What the evidence shows, and what it does not.">
        Two kinds of result exist so far: development checks on synthetic text, and an offline
        replay of real student logs. Neither is a learning result. Each number says which kind it is, and the limitations page says why each claim is phrased the way it is.
      </PageIntro>
      <aside className="research-product" aria-labelledby="research-product-h">
        <h2 id="research-product-h">The product this research is for</h2>
        <p>
          ARIA&rsquo;s free practice tutor lives at <a href="/practice">/practice</a>. A student pastes or types a math problem, works it one step at a
          time, and gets hints in stages instead of the answer. Tutors can share a room link from <a href="/tutor">/tutor</a>. The research on these pages is
          about the timing rule inside that tutor: when to hold a hint back and when to offer one.
        </p>
        <p>
          <a href="/practice">Paste a problem and practice →</a>
        </p>
      </aside>
      <Research compact />
      <section className="rcards" aria-labelledby="rcards-h">
        <h2 id="rcards-h" className="sys-sr">Research pages</h2>
        <ul>
          <li><a href="/research/paper"><span className="sys-label">Paper</span><strong>Evaluating Hint Timing from Logs</strong><span>CALE-AI 2027, a workshop at AAAI-27. Title, authors, venue and what acceptance means.</span></a></li>
          <li><a href="/research/results"><span className="sys-label">Results</span><strong>What we have measured so far.</strong><span>The timing model on held-out students, the problem bank, the language classifier, and the evidence gates.</span></a></li>
          <li><a href="/research/limitations"><span className="sys-label">Limitations</span><strong>What the current evidence does not show.</strong><span>Why each claim is phrased the way it is, and the questions only students and teachers can answer.</span></a></li>
          <li><a href="/research/try"><span className="sys-label">Try it</span><strong>Replay three sessions.</strong><span>Watch the ARIA-Pace gate and a speak-on-every-wrong-step tutor decide on the same answers.</span></a></li>
          <li><a href="/research/api"><span className="sys-label">API</span><strong>Three lines to gate your own tutor.</strong><span>The Python package and the free endpoint that run the same frozen policy.</span></a></li>
          <li><a href="/research/background"><span className="sys-label">Background</span><strong>Ideas this builds on.</strong><span>The learning-sciences research behind the question, and what ARIA does not test.</span></a></li>
        </ul>
      </section>

    </ResearchShell>
  );
}
