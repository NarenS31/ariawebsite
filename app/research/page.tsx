import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { LegacyHash } from "@/src/research/LegacyHash";
import { ResearchShell } from "@/src/research/ResearchShell";
import { PaceLimitItems } from "@/src/research/PaceLimits";
import { Threshold3D } from "@/src/system/Threshold3D";
import { Term } from "@/src/system/Term";
import { headline } from "@/src/v2/paceData";

export const metadata: Metadata = shareMeta("/research", "Research | ARIA Research Initiative", "ARIA's evidence to date, in short: what has been measured, the paper, the limitations, and where to try the policy.");

/* The research overview as a project page (2026-12-18): the paper's title, authors and venue, a one-line summary, links,
   three numbers, one figure, the short version, one limits box, then the technical pages. Every sentence here already
   appears elsewhere on the site (/pace, /research/paper, the nav); only the layout is new. The detailed evidence ledger
   lives on /research/results. */
export default function Page() {
  return (
    <ResearchShell active="">
      <LegacyHash />
      <header className="rproj">
        <p className="rproj__eyebrow">Research</p>
        <h1 className="rproj__title">Evaluating Hint Timing from Logs: A Risk-Based Policy and the Limits of Replay</h1>
        <p className="rproj__byline">
          <span>Karthikeya Malireddy and Naren Saravanan</span>
          <span className="rproj__venue">CALE-AI 2027, a workshop at AAAI-27 (non-archival)</span>
        </p>
        <p className="rproj__tldr">
          A timing rule for a math tutor, evaluated by replaying the logs of {headline.testStudents} <Term k="held-out">held-out</Term> students. An <Term k="offline-replay">offline replay</Term>, not a classroom trial.
        </p>
        <nav className="rproj__links" aria-label="Paper, demo, code and citation">
          <a href="/research/paper">Paper</a>
          <a href="/research/try">Try it</a>
          <a href="/research/api">API</a>
          <a href="/pace#cite">Cite this work</a>
        </nav>
      </header>

      <section className="rproj__nums" aria-label="Headline results">
        <dl>
          <div>
            <dd>{headline.fewer}%</dd>
            <dt>fewer <Term k="skill-sequence">skill sequences</Term> hinted, Quiet setting, against hinting after every wrong step</dt>
          </div>
          <div>
            <dd>{headline.missedPct}%</dd>
            <dt><Term k="missed-help">missed help</Term>: {headline.missedN} of {headline.missedOf} stuck sequences (95% CI {headline.ciLow}–{headline.ciHigh}%)</dt>
          </div>
          <div>
            <dd>{headline.testStudents}</dd>
            <dt>held-out test students, evaluated once</dt>
          </div>
        </dl>
      </section>

      <figure className="rproj__fig figure--3d">
        <Threshold3D label="The trade-off in 3D: hints given per student against missed help, with the threshold as depth, on the locked test. Always helping gives 2.54 hints and 0% missed help. ARIA-Pace Quiet (threshold 0.57) gives 1.22 and 3.7%, Balanced (0.19) 2.15 and 0.2%, Supportive (0.09) 2.46 and 0%. A tuned two-wrong-in-a-row rule gives 1.28 with 25.9% missed, a matched-rate random rule 1.22 with 33.2%, and an untuned three-wrong rule 0.70 with 56.6%. The slider below moves a point along the threshold sweep and reads out its values." />
        <figcaption>
          <strong>The trade-off.</strong> Hints given per student against missed help on the locked test. Down and to the left is better. The three yellow points are ARIA-Pace&rsquo;s settings; the other markers are baselines scored at the Quiet setting.
        </figcaption>
      </figure>

      <section className="rproj__sec" aria-labelledby="rproj-short">
        <h2 id="rproj-short">The short version.</h2>
        <p>
          When a student writes a wrong step, should a tutor speak right away or wait? ARIA-Pace is a timing rule: a <Term k="knowledge-tracing">knowledge-tracing</Term> model estimates the chance the student is getting stuck, and the tutor gives a hint only when that risk passes a threshold set by how costly an interruption is compared with a late hint. On a <Term k="locked-test">locked test</Term> of {headline.testStudents} students, the Quiet setting hinted {headline.fewer}% fewer skill sequences than hinting after every wrong step, and missed help in {headline.missedPct}% of stuck sequences ({headline.missedN} of {headline.missedOf}). This is an offline replay of logged data, not a classroom trial. It cannot show how a student would have responded to help, and we make no claim about learning.
        </p>
      </section>

      <section className="rproj__sec rproj__limits" aria-labelledby="rproj-limits">
        <h2 id="rproj-limits">What this does not show.</h2>
        <ol className="limits">
          <PaceLimitItems />
        </ol>
      </section>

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

      <section className="rcards" aria-labelledby="rcards-h">
        <h2 id="rcards-h" className="rproj__details-h">Technical details</h2>
        <ul>
          <li><a href="/pace"><span className="sys-label">ARIA-Pace</span><strong>When should a math tutor stay quiet?</strong><span>The timing rule and its locked-test results.</span></a></li>
          <li><a href="/research/results"><span className="sys-label">Results</span><strong>What we have measured so far.</strong><span>The timing model on held-out students, the problem bank, the language classifier, and the evidence gates.</span></a></li>
          <li><a href="/research/limitations"><span className="sys-label">Limitations</span><strong>What the current evidence does not show.</strong><span>Why each claim is phrased the way it is, and the questions only students and teachers can answer.</span></a></li>
          <li><a href="/methodology"><span className="sys-label">Methodology</span><strong>How ARIA plans to earn its claims.</strong><span>Which claim each kind of evidence can support, from software checks to learning outcomes, and which results are still pending.</span></a></li>
          <li><a href="/research/background"><span className="sys-label">Background</span><strong>Ideas this builds on.</strong><span>The learning-sciences research behind the question, and what ARIA does not test.</span></a></li>
          <li><a href="/research/api"><span className="sys-label">API</span><strong>Three lines to gate your own tutor.</strong><span>The Python package and the free endpoint that run the same frozen policy.</span></a></li>
        </ul>
      </section>
    </ResearchShell>
  );
}
