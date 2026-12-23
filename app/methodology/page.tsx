import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { HelpModel, LanguageSignals, SitePage, WatchedStates, Workflow } from "@/src/AriaExperience";
import { StudentValue } from "@/src/HomeSections";
import { More } from "@/src/system/More";
import { MoreToggle } from "@/src/system/MoreToggle";
import { DisclosureHash } from "@/src/system/DisclosureHash";
import "@/src/system/content-linear.css";
import "@/src/system/methodology-linear.css";

export const metadata: Metadata = shareMeta("/methodology", "Research Methodology | ARIA Research Initiative", "How the tutor decides what to do, and how ARIA plans to earn its claims: evidence levels, research protocols, current metrics, and unanswered questions.");

const glossary = [
  {
    term: "Development benchmark",
    meaning:
      "A development benchmark tests for software weaknesses. Synthetic benchmark scores are not evidence that students learn more.",
  },
  {
    term: "Human ground truth",
    meaning:
      "Human ground truth consists of labels created independently by trained people using a locked codebook, without seeing ARIA’s prediction.",
  },
  {
    term: "Active control",
    meaning:
      "An active control uses the same tasks, interface, time, and base model, but does not include ARIA’s learner-conditioned pipeline.",
  },
  {
    term: "Transfer",
    meaning:
      "A student uses planning, checking, or self-correction on a new task while ARIA is absent.",
  },
];

// Rows that describe only the summit build. /practice reads no language signal: app/api/tutor/route.ts and
// src/practice/ladder.ts pick a reply from the step check, failed tries, nudges given and hint requests only.
const summitEvidenceRows = [
  {
    layer: "Observable language",
    status: "Uncertainty, frustration, and help-seeking flags",
    meaning: "Independent annotation on real student language is pending.",
    claim: "Language flags shape the tone of help; the math checker determines correctness.",
  },
];

const evidenceRows = [
  {
    layer: "Task models",
    status: "30 problems whose reference answers SymPy checked at export time, in the ~/aria build pipeline",
    meaning: "Educator correctness review is pending.",
    claim: "SymPy checks every reference answer at export time, in the ~/aria build pipeline (run by this site’s scripts/export_pace_assets.py, which loads ~/aria’s agent/demo_bank.py), across algebra, trigonometry and calculus: it re-derives 20 of the 30 from the problem itself (including all 8 featured problems) and checks the other 10 by substitution and against authored test answers, and any failure stops the export. No symbolic engine runs on /practice: a step is compared with those answers by a small expression parser and numeric checks, and a pasted problem is judged by an AI verdict or the student’s own check. Summit demo (October 2026): that build ran SymPy on each step live.",
  },
  {
    layer: "Response quality",
    status: "0 answer leaks, 0 math errors, 0 crashes in scripted harness runs on the 8 featured problems",
    meaning: "Independent human evaluation remains pending.",
    claim: "These results come from a scripted software test on chosen inputs, not a student study. The results are recorded in results/demo_harness_summit_pace.json in the aria.kls repository on the summit-pace-mac branch.",
  },
  {
    layer: "Intervention timing",
    status: "52% fewer interventions in offline replay (Quiet cost setting, 3-correct-in-a-row mastery definition)",
    meaning: "We evaluated the policy using held-out ASSISTments 2009–10 logs. Interruptions were weighted three times as costly as delayed help; reversing those weights reduces the saving to 3%.",
    claim: "The policy missed help in 3.7% of stuck sequences (19 of 518; 95% CI 2.2–5.3%). Results and protocol are on the ARIA-Pace page. Replay does not establish that an intervention works.",
  },
  {
    layer: "Synthetic stress test",
    status: "84.6% same-generator synthetic accuracy",
    meaning: "The balanced score is 0.837; the cross-generator gap is 9.05 points.",
    claim: "These results are useful for debugging, not for establishing learning benefits.",
  },
  {
    layer: "Student outcomes",
    status: "0 completed controlled studies",
    meaning: "Feasibility, learning, retention, and transfer remain untested with students.",
    claim: "We do not claim that ARIA improves learning outcomes.",
  },
];

export default function MethodologyPage() {
  return (
    <SitePage theme="dark">
    <div className="clin clin--doc clin--methodology methodology-page">

      <DisclosureHash />
      <article className="methodology-note">
        <header className="methodology-hero">
          <p className="kicker">Research note 01</p>
          <h1>How ARIA plans to earn its claims.</h1>
          <p>
            ARIA separates software checks, educator judgment, real-language validation, student
            feasibility, and learning outcomes. A result advances only the claim it actually tests.
          </p>
          <div className="methodology-status">
            <span>Current status</span>
            <strong>Research infrastructure ready</strong>
            <small>Independent human evidence and student outcomes remain pending</small>
          </div>
        </header>

        <section className="methodology-section">
          <p className="kicker">The research question</p>
          <h2>Can ARIA provide grounded help without taking over the work?</h2>
          <p>
            The program tests several different questions: whether tasks are correct, whether
            responses use the student’s actual reasoning, whether language labels match independent
            human judgments, and eventually whether students learn and transfer strategies.
          </p>
        </section>

        {/* How the tutor decides: the former /method page (it redirects here, next.config.ts), text unchanged. Its
            sections keep the /method styles (.clin--method in content-linear.css), tuned to this page's measure in
            methodology-linear.css. */}
        <section className="methodology-section methodology-method-intro" id="how-the-tutor-decides">
          <p className="kicker">Method</p>
          <h2>How the tutor decides what to do.</h2>
          <p>
            A policy that treats staying quiet as a decision, and a four-stage ladder for when it
            does speak: Productive Struggle — Hints Held, Rule cue, Pinpoint check, and Twin example
            (the same labels the practice workspace shows during a session). This section describes the
            current <a href="/practice">/practice</a>{" "}tutor; sections labelled &ldquo;Summit demo
            (October 2026)&rdquo; keep the description of the earlier summit build. The timing model behind the policy is
            documented on the <a href="/pace">ARIA-Pace page</a>.
          </p>
        </section>
        <div className="clin--method methodology-method">
          <StudentValue collapsible />
          <Workflow collapsible />
          <HelpModel collapsible />
          <WatchedStates collapsible />
          <LanguageSignals collapsible />
        </div>

        <section className="methodology-section">
          <More head={<><span className="kicker">Evidence sequence</span><h2>Five gates, from a working system to a learning claim.</h2></>}>
          <ol className="methodology-process">
            <li>
              <span>01</span>
              <div>
                <h3>Validate the task bank.</h3>
                <p>
                  Two subject-qualified educators independently review answer models, solution
                  paths, misconceptions, hints, and scoring criteria. Disagreements stay visible.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Blindly compare response quality.</h3>
                <p>
                  Educators rate paired conditions for problem grounding, student grounding,
                  usefulness, actionability, ownership, answer leakage, and invented student actions.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Validate language on real student messages.</h3>
                <p>
                  Two trained annotators label observable reasoning moves with exact evidence spans.
                  Evaluation is split by complete student or session, never random messages.
                </p>
              </div>
            </li>
            <li>
              <span>04</span>
              <div>
                <h3>Run a reviewed feasibility pilot.</h3>
                <p>
                  With institutional review, parent permission, and student assent, test whether the
                  tool is understandable, usable, and safe before asking whether it is effective.
                </p>
              </div>
            </li>
            <li>
              <span>05</span>
              <div>
                <h3>Measure learning against an active control.</h3>
                <p>
                  Use independent outcome tasks, concealed assignment, blinded scoring, intention-to-
                  treat analysis, and a delayed no-ARIA transfer measure.
                </p>
              </div>
            </li>
          </ol>
          </More>
        </section>

        <section className="methodology-section">
          <p className="kicker more-row" id="evidence-ledger"><MoreToggle controls="more-ledger">Current evidence ledger</MoreToggle></p>
          <div className="methodology-result-grid">
            <article>
              <strong>30</strong>
              <h3>Demo problems</h3>
              <p>SymPy checked the reference answers at export time, in the ~/aria build pipeline (re-deriving 20 of 30), not live; /practice checks steps against them without a symbolic engine. Independent educator review is pending.</p>
            </article>
            <article>
              <strong>0</strong>
              <h3>Answer leaks in scripted tests</h3>
              <p>The scripted harness replies contained no false mathematical claims. These checks are not evidence from real students.</p>
            </article>
            <article>
              <strong>0</strong>
              <h3>Completed outcome studies</h3>
              <p>No classroom learning effectiveness claim is being made.</p>
            </article>
          </div>

          <More id="more-ledger" label="More on the evidence ledger: the full table and the summit demo row">
          <div className="methodology-table-wrap" tabIndex={0} role="region" aria-labelledby="evidence-ledger">
            <table>
              <thead>
                <tr>
                  <th scope="col">Evidence layer</th>
                  <th scope="col">Current status</th>
                  <th scope="col">What remains</th>
                  <th scope="col">Claim allowed today</th>
                </tr>
              </thead>
              <tbody>
                {evidenceRows.map((row) => (
                  <tr key={row.layer}>
                    <th scope="row">{row.layer}</th>
                    <td>{row.status}</td>
                    <td>{row.meaning}</td>
                    <td>{row.claim}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 id="evidence-summit" style={{ marginTop: "2.5rem" }}>Summit demo (October 2026)</h3>
          <p>
            This row describes the build shown at the October 2026 summit, which had a language
            analyzer. The <a href="/practice">/practice</a> tutor reads no language signal: what it
            says depends only on whether the step checked out, how many tries have failed, how many
            hints have been given, and whether the student asked for one.
          </p>
          <div className="methodology-table-wrap" tabIndex={0} role="region" aria-labelledby="evidence-summit">
            <table>
              <thead>
                <tr>
                  <th scope="col">Evidence layer</th>
                  <th scope="col">Current status</th>
                  <th scope="col">What remains</th>
                  <th scope="col">Claim allowed at the summit</th>
                </tr>
              </thead>
              <tbody>
                {summitEvidenceRows.map((row) => (
                  <tr key={row.layer}>
                    <th scope="row">{row.layer}</th>
                    <td>{row.status}</td>
                    <td>{row.meaning}</td>
                    <td>{row.claim}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </More>
        </section>

        <section className="methodology-section">
          <More head={<><span className="kicker">Reading the language</span><h2>Four terms that prevent inflated claims.</h2></>}>
          <dl className="methodology-glossary">
            {glossary.map((item) => (
              <div key={item.term}>
                <dt>{item.term}</dt>
                <dd>{item.meaning}</dd>
              </div>
            ))}
          </dl>
          </More>
        </section>

        <section className="methodology-section">
          <div className="more-row">
            <p className="kicker">Sources behind the design</p>
            <h2><MoreToggle controls="more-sources">Evidence for the method, not proof of the product.</MoreToggle></h2>
          </div>
          <p>
            These sources support how ARIA should be studied. They do not establish that ARIA is
            effective.
          </p>
          <More id="more-sources" label="Show the sources">
          <dl className="methodology-glossary">
            <div>
              <dt>
                <a href="https://doi.org/10.3389/fpsyg.2021.749749">
                  Observable self-regulated learning
                </a>
              </dt>
              <dd>Human coding of planning, monitoring, evaluation, and related think-aloud activity.</dd>
            </div>
            <div>
              <dt>
                <a href="https://aclanthology.org/2025.bea-1.77/">
                  Human evaluation of AI tutors
                </a>
              </dt>
              <dd>Mistake identification, guidance, and actionability evaluated with human labels.</dd>
            </div>
            <div>
              <dt>
                <a href="https://aclanthology.org/2023.findings-emnlp.372/">
                  Grounded tutoring dialogue
                </a>
              </dt>
              <dd>Teacher-authored scaffolding and documented risks of incorrect feedback or answer revelation.</dd>
            </div>
            <div>
              <dt>
                <a href="https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition">
                  Metacognition guidance
                </a>
              </dt>
              <dd>Planning, monitoring, and evaluation taught explicitly inside subject learning.</dd>
            </div>
            <div>
              <dt>
                <a href="https://ies.ed.gov/ncee/wwc/Docs/referenceresources/wwc_standards_handbook_v4.pdf">
                  What Works Clearinghouse standards
                </a>
              </dt>
              <dd>Randomization, attrition, baseline equivalence, eligible outcomes, and study confounds.</dd>
            </div>
            <div>
              <dt>
                <a href="https://www.hhs.gov/ohrp/regulations-and-policy/guidance/faq/children-research/index.html">
                  Research with children
                </a>
              </dt>
              <dd>Institutional review, parental permission, affirmative assent, and risk requirements.</dd>
            </div>
          </dl>
          </More>
        </section>

        <section className="methodology-limitations">
          <More head={<><span className="kicker">Limitations</span><h2>What ARIA does not know yet.</h2></>}>
          <ul>
            <li>The 30 demo problems have not yet been approved by independent educators.</li>
            <li>The observable-move baseline has not yet been tested against real human labels.</li>
            <li>The paired response conditions have not yet received locked, blinded ratings.</li>
            <li>Timing has been tested on logs, not on students. Replay does not show that helping at that moment works.</li>
            <li>The cost of an interruption is an assumed weight in an offline simulation, not a measured harm or benefit.</li>
            <li>The 52% is under the ASSISTments 3-correct-in-a-row definition. Cross-validated, the quiet saving is 7.1% to 41.6% under the four other definitions we tested (50.7% under 3-correct-in-a-row, with 6.2% missed help; missed help is about 4 to 6%, 3.7% on the locked test).</li>
            <li>The live demo uses one pooled parameter set rather than the per-skill parameters the evaluated policy used; on validation this changes about 14% of Quiet wrong-step decisions, so the demo approximates the evaluated policy. Response time was tested and did not clear the bar set in the specification before testing.</li>
            <li>The timing model was fitted on ASSISTments math logs (grade level not stated), not calculus, and needs re-calibration before deployment.</li>
            <li>The language analyzer was evaluated only on synthetic messages; the ARIA-Pace gate and its published results do not depend on it. In the demo its flags (they need an explicit feeling word) can add an affect-based reply or prompt a reply to a words-only message, but never override correctness.</li>
            <li>The <a href="/practice">/practice</a>{" "}workspace accepts clipboard screenshots, drag-and-drop images, and scratchpad photos as well as typed math; reading an image needs the AI tutor, and the AI&rsquo;s reading of an image can be wrong. The summit demo used typed math only, and the replay results on this page come from typed logs, not images.</li>
            <li>No student study has established usability, learning, retention, or transfer.</li>
            <li>Synthetic benchmark performance does not establish real-student understanding.</li>
            <li>ARIA is an educational prototype, not a diagnostic or clinical tool.</li>
          </ul>
          </More>
        </section>

        <section className="methodology-next">
          <div>
            <p className="kicker">Evidence base</p>
            <h2>Built from learning science and rigorous evaluation standards.</h2>
          </div>
          <p>
            The design draws on observable self-regulated-learning coding, human evaluation of AI
            tutoring, grounded tutoring dialogue, metacognitive transfer research, and What Works
            Clearinghouse standards. Those sources justify the study design, not ARIA’s
            effectiveness.
          </p>
        </section>

        <footer className="methodology-footer">
          <p>Prepared by Naren Saravanan and Karthik Malireddy · ARIA Research Initiative</p>
          <a href="mailto:11narensara11@gmail.com?subject=ARIA%20research%20methodology">
            Ask about the methodology <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </article>
    </div>
    </SitePage>
  );
}
