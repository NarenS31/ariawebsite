import { StudentFeedback, SitePage, Summit } from "../AriaExperience";
import Timeline, { type Phase } from "./Timeline";

// Wording is as supplied by the team. The one mention of the second dataset carries no numbers.
const phases: Phase[] = [
  {
    n: 1,
    status: "Complete",
    title: "Synthetic think-aloud data",
    body: "Generate think-aloud examples to build and test a first version of the system. This shows the pipeline works end to end. It does not show that it works for real students.",
  },
  {
    n: 2,
    status: "Current",
    title: "Timing model on real student logs",
    body: "ARIA-Pace combines a knowledge-tracing model fitted on public student logs with a timing rule. We evaluated it on locked splits from 2009–10 and 2012–13. The second set of results remains unpublished until the dataset terms are confirmed. These evaluations replay historical logs rather than testing the tutor in a classroom.",
    href: "/pace",
    hrefLabel: "Read the results",
  },
  {
    n: 3,
    status: "Planned",
    title: "Student interviews",
    body: "We plan to interview students about where they get stuck in math, what help they have rejected, and how they want to interact. Ethics review and consent must come first.",
  },
  {
    n: 4,
    status: "Planned",
    title: "Formative prototype testing",
    body: "We plan to observe small sessions where students use the prototype on math work. We will use these sessions to identify prompts that misfire, annoy, or get ignored and revise them before making outcome claims.",
  },
  {
    n: 5,
    status: "Planned",
    title: "Classroom and teacher-informed evaluation",
    body: "We plan to design an evaluation with teachers in real instructional settings, using measures they consider meaningful. This stage would allow us to begin investigating learning outcomes.",
  },
];

// The planned trial, as described in the team's CALE-AI paper. Numbers are the paper's; do not round.
const nextSteps = [
  {
    label: "Pilot first",
    body: "Detecting a 5-percentage-point difference in correctness with 80% power takes about 750 students with 10 sessions each, or 1,500 with 5. That may be more than one school can supply, so a step-level pilot comes first, to measure how many decision points a step-level tutor produces per session.",
  },
  {
    label: "Then the trial",
    body: "Students can still ask for help, teachers can override, and missed help is monitored as a safety outcome. The main outcome is the first answer on the next problem. We also measure mastery, a short pre/post test, hint requests, and short frustration and perceived-control ratings, over 5–10 sessions.",
  },
  {
    label: "Before anything",
    body: "Ethics approval from the institution, informed consent from parents and assent from students.",
  },
];

export default function RoadmapPage() {
  return (
    <SitePage theme="dark">
      <div className="v2">
        <header className="band band--grid pagehead">
          <div className="wrap g12">
            <div className="c-7">
              <p className="eyebrow">Research roadmap</p>
              <h1>Five phases, in order.</h1>
            </div>
          </div>
        </header>
        <section className="band band--white timeline-band" aria-label="Research phases">
          <div className="wrap">
            <Timeline phases={phases} />
          </div>
        </section>
        <section className="band band--white next-band" aria-labelledby="whats-next">
          <div className="wrap">
            <div className="next">
              <div className="next__head">
                <h2 id="whats-next">What&rsquo;s next</h2>
                <p>
                  We plan a micro-randomized trial: the tutor randomizes at each wrong step, not once per student,
                  offering a hint with probability 0.5, until a hint has been given on that problem set.
                </p>
              </div>
              <dl className="next__rows">
                {nextSteps.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <div className="v2-legacy">
          <StudentFeedback />
          <Summit />
        </div>
      </div>
    </SitePage>
  );
}
