import { LetterIn } from "../system/LetterIn";
import { SitePage } from "../AriaExperience";
import { Reveal } from "./motion";
import StartHero from "../practice/StartHero";
import { Preloader } from "../system/Preloader";
import { PaceScene } from "../system/PaceScene";
import { HowShowcase } from "../system/HowShowcase";
import "../system/home-linear.css";
import { pixelFontScope } from "../fonts/pixel";

export function JoinCards({ compact = false }: { compact?: boolean }) {
  const cards = [
    { tone: "yellow", who: "Teachers", ask: "Try the 8-moment teacher activity, and help plan a reviewed classroom pilot.", href: "/join" },
    { tone: "ink", who: "Researchers", ask: "Review our methods, replicate the replay, or collaborate.", href: "/join" },
    { tone: "warm", who: "Students", ask: "Tell us how a hint should feel when you are stuck.", href: "/join" },
    { tone: "tint", who: "Advisors and mentors", ask: "We are looking for an adult advisor for ethics review and study design.", href: "/join" },
  ];
  return (
    <ul className={`joincards${compact ? " joincards--compact" : ""}`}>
      {cards.map((c) => (
        <li key={c.who} className={`joincard joincard--${c.tone}`}>
          <h3>{c.who}</h3>
          <p>{c.ask}</p>
          <a href={c.href}>
            Get in touch <span aria-hidden="true">→</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <SitePage theme="dark">
      <div className={`home-lin ${pixelFontScope}`}>
      <Preloader />
      <StartHero dark />
      {/* Each fact restates existing copy: no account (StartHero, /practice), the hint stages (ladder.ts), who checks a step
          (route.ts: answer key, AI verdict, or the student's self-check), and /research's limitations section. No counts. */}
      <section className="trust" aria-label="At a glance">
        <ul className="trust__row">
          <li>No account needed</li>
          <li>Hints in stages, not answers</li>
          <li>Each step is checked by an answer key, the AI, or you</li>
          <li>Research published with its limitations</li>
        </ul>
      </section>
      {/* Three paths (approved 2026-12-18): who the site is for, each with its existing call to action. */}
      <nav className="paths" aria-label="Where to start">
        <a className="paths__card" href="/practice">
          <span className="paths__who">Students</span>
          <strong>Hints in stages, not answers</strong>
          <span className="paths__go">Paste a problem and practice <span aria-hidden="true">→</span></span>
        </a>
        <div className="paths__card">
          <span className="paths__who">Teachers and tutors</span>
          <strong>Send your students a practice room.</strong>
          <a className="paths__go" href="/tutor">Create a room link <span aria-hidden="true">→</span></a>
          <a className="paths__go" href="/activity">Try the 8-moment teacher activity <span aria-hidden="true">→</span></a>
        </div>
        <a className="paths__card" href="/research/api">
          <span className="paths__who">Developers</span>
          <strong>Three lines to gate your own tutor.</strong>
          <span className="paths__go">API <span aria-hidden="true">→</span></span>
        </a>
      </nav>
      <div className="v2">
        {/* Live ARIA-Pace scene. Every word is existing copy: the heading is /pace's h1, the caption is the "stall" session's
            title and blurb from src/sandbox/transcripts.ts, with "the gate" changed to "the tutor" (humanizer review, approved 2026-12-16), the link text is the research card's below. */}
        <section className="band home-scene" aria-labelledby="scene-h">
          <div className="home-scene__stick">
          <div className="wrap home-scene__grid">
            <Reveal className="sechead">
              <p className="eyebrow">ARIA-Pace</p>
              <h2 id="scene-h"><LetterIn text={"When should a math tutor stay quiet?"} /></h2>
              <p className="home-scene__title">Flailing, then a real stall</p>
              <p>The student keeps missing on the first try. Watch the tutor hold back, then step in once the risk that they’re stuck crosses the line.</p>
              <a className="textlink" href="/pace">
                See ARIA-Pace <span aria-hidden="true">→</span>
              </a>
            </Reveal>
            <PaceScene label="Flailing, then a real stall. The student keeps missing on the first try. Watch the tutor hold back, then step in once the risk that they’re stuck crosses the line." />
          </div>
          </div>
        </section>
        <section className="band band--warm home-how" id="how-it-works" aria-labelledby="how-h">
          <div className="wrap">
            <Reveal className="sechead">
              <p className="eyebrow">How it works</p>
              <h2 id="how-h"><LetterIn text={"Three steps, and the thinking stays yours."} /></h2>
            </Reveal>
            {/* Every claim here is checked against src/practice (PracticeApp, ladder.ts, replay.ts, ReplayCard) and app/api/tutor/route.ts.
                Images are real /practice crops from one scripted session on a bank problem (see the hero commit message). */}
            <HowShowcase
              labelledBy="how-h"
              steps={[
                {
                  title: "Paste or type the problem",
                  img: { src: "/images/how-paste.webp", width: 1400, height: 964, alt: "The /practice start panel: paste a screenshot with Ctrl or Cmd+V, drop or upload an image, take a photo, or type the problem." },
                  body: (
                    <>
                      Paste a screenshot (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>V</kbd>), drag in an image, upload a photo, or type it. Or pick one of
                      ARIA&rsquo;s 30 practice problems in algebra, trigonometry and calculus.
                    </>
                  ),
                },
                {
                  title: "Solve one step at a time",
                  img: { src: "/images/how-stages.webp", width: 912, height: 416, alt: "The hint-stage tracker in /practice: four stages, Hold, Rule cue, Pinpoint and Twin, with Rule cue active after a wrong step." },
                  body: (
                    <>
                      Each step you submit is checked and marked, for example &ldquo;Equivalent / Valid Progress&rdquo; or &ldquo;Check Sign or Algebra.&rdquo;
                      After a wrong try, the tutor may wait so you can fix it yourself. If you stay stuck, or press &ldquo;I&rsquo;m Actually Stuck,&rdquo; the
                      help builds in stages: a reminder of the rule, then a pointer to the exact spot, then a similar worked example. You get
                      questions and examples, never the answer.
                    </>
                  ),
                },
                {
                  title: "Review your replay",
                  img: { src: "/images/how-replay.webp", width: 1270, height: 1026, alt: "The Thinking Replay card after a solved problem: thinking time, self-corrections without a hint, hints held, first intervention, and each step's status and time." },
                  body: (
                    <>
                      The Thinking Replay shows each step&rsquo;s status, your timing, and where hints came in. It keeps only statuses and timing,
                      not what you wrote. You can copy a receipt to send your tutor.
                    </>
                  ),
                },
              ]}
            />
            <p className="home-how__note">
              Steps on ARIA&rsquo;s problems are checked against an answer key. On a pasted problem, the AI tutor checks them, and when it
              cannot tell, you do. AI checks and questions can be wrong, and a question can give away more than it should. Nothing here has
              been shown to improve learning. <a href="/methodology#how-the-tutor-decides">How the tutor decides when to help</a>
            </p>
            <a className="textlink" href="/practice">
              Paste a problem and practice <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section className="band band--white home-tutor" id="tutors" aria-labelledby="tutors-h">
          <div className="wrap g12 home-split">
            <Reveal className="c-6">
              {/* Matches src/practice/TutorRoom.tsx and room.ts: stateless rooms, problem list carried in the link, no live view, receipt pasted by the student. */}
              <p className="eyebrow">For tutors</p>
              <h2 id="tutors-h"><LetterIn text={"Send your students a practice room."} /></h2>
              <p>
                Create a room link and share it with your own students. Add up to 20 problems, one per line, or leave the list empty and
                students paste their own. Nobody needs a login or an account.
              </p>
              <dl className="home-tutor__see">
                <div>
                  <dt>What you see</dt>
                  <dd>
                    A short receipt, if a student copies it and sends it to you: problems attempted, hints held, questions shown, and work
                    time, labelled with the six-character room code.
                  </dd>
                </div>
                <div>
                  <dt>What you do not see</dt>
                  <dd>
                    Your students&rsquo; steps or answers, or a live view of their work. Rooms are not stored; your problem list travels inside
                    the link, so anyone with the link can read it.
                  </dd>
                </div>
              </dl>
              <a className="start__btn start__btn--primary" href="/tutor">For tutors: create a room link</a>
            </Reveal>
            <Reveal className="c-6" delay={80}>
              <figure className="home-shot">
                {/* Real /tutor output at 1280px wide with three sample problems; the link shows the production origin instead of localhost. */}
                <img
                  src="/images/tutor-room.webp"
                  width={1472}
                  height={1363}
                  loading="lazy"
                  alt="The /tutor page after creating a room: three problems typed one per line, the option to let students paste their own, the Create room link button, and the new room code with its shareable link."
                />
              </figure>
            </Reveal>
          </div>
        </section>

        <section className="band band--tint home-research" id="research" aria-labelledby="research-h">
          <div className="wrap">
            <Reveal className="sechead">
              <p className="eyebrow">Research and benchmarks</p>
              <h2 id="research-h"><LetterIn text={"Research behind ARIA."} /></h2>
              <p>
                We built the rule that decides when to hold back a hint from public records of real students&rsquo; practice, then tested it by
                replaying those records. We haven&rsquo;t run a study with students yet.
              </p>
            </Reveal>
            <ul className="home-cards">
              <li>
                <a href="/research/paper">
                  <h3>Hint timing study (CALE-AI 2027)</h3>
                  <p>How a risk-based policy decides when to hold a hint, and the limits of evaluating it by replaying logs. Peer-reviewed; the workshop is non-archival.</p>
                  <span className="home-cards__go">Read about the paper <span aria-hidden="true">→</span></span>
                </a>
              </li>
              <li>
                <a href="/methodology">
                  <h3>Methodology</h3>
                  <p>Which claim each kind of evidence can support, from software checks to learning outcomes, and which results are still pending.</p>
                  <span className="home-cards__go">Read the methodology <span aria-hidden="true">→</span></span>
                </a>
              </li>
              <li>
                <a href="/pace">
                  <h3>Benchmarks and limitations</h3>
                  <p>Replay results on held-out students, robustness checks, and what an offline replay cannot show.</p>
                  <span className="home-cards__go">See ARIA-Pace <span aria-hidden="true">→</span></span>
                </a>
              </li>
            </ul>
          </div>
        </section>
      </div>
      </div>
    </SitePage>
  );
}
