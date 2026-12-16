import { SitePage } from "../AriaExperience";
import { Reveal } from "./motion";
import StartHero from "../practice/StartHero";

export function JoinCards({ compact = false }: { compact?: boolean }) {
  const cards = [
    { tone: "yellow", who: "Teachers", ask: "Try the 8 moments and help plan a reviewed classroom pilot.", href: "/join" },
    { tone: "ink", who: "Researchers", ask: "Review our methods, replicate the replay, or collaborate.", href: "/join" },
    { tone: "warm", who: "Students", ask: "Tell us how a hint should feel when you are stuck.", href: "/join" },
    { tone: "tint", who: "Advisors and mentors", ask: "We are looking for an adult advisor for ethics review and study design.", href: "/join" },
  ];
  return (
    <ul className={`joincards${compact ? " joincards--compact" : ""}`}>
      {cards.map((c, i) => (
        <li key={c.who} className={`joincard joincard--${c.tone}`} style={{ ["--tilt" as string]: `${[-0.6, 0.5, -0.4, 0.6][i]}deg` }}>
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
    <SitePage progress>
      <StartHero />
      {/* Each fact restates existing copy: no account (StartHero, /practice), the hint stages (ladder.ts), who checks a step
          (route.ts: answer key, AI verdict, or the student's self-check), and /research's limitations section. No counts. */}
      <section className="trust" aria-label="At a glance">
        <ul className="trust__row">
          <li>No account needed</li>
          <li>Hints in stages, not answers</li>
          <li>Step checks: answer key, AI check, or your own check</li>
          <li>Research published with its limitations</li>
        </ul>
      </section>
      <div className="v2">
        <section className="band band--warm home-how" id="how-it-works" aria-labelledby="how-h">
          <div className="wrap">
            <Reveal className="sechead">
              <p className="eyebrow">How it works</p>
              <h2 id="how-h">Three steps, and the thinking stays yours.</h2>
            </Reveal>
            {/* Every claim here is checked against src/practice (PracticeApp, ladder.ts, replay.ts, ReplayCard) and app/api/tutor/route.ts. */}
            <ol className="home-steps">
              <li>
                <span className="home-steps__n" aria-hidden="true">1</span>
                <h3>Bring a problem</h3>
                <p>
                  Paste a screenshot (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>V</kbd>), drag an image onto the page, upload one or take a photo, or type the
                  problem. Or pick one of ARIA&rsquo;s 30 practice problems in algebra, trigonometry and calculus.
                </p>
                <p>No account, nothing to install.</p>
              </li>
              <li>
                <span className="home-steps__n" aria-hidden="true">2</span>
                <h3>Work it one step at a time</h3>
                <p>
                  Write each line in the step-by-step derivation and submit it. Each step gets a status: valid progress, check your sign or algebra, or
                  needs a next step. ARIA&rsquo;s own problems are checked against an answer key; a pasted problem is checked by the AI tutor, and when it
                  cannot tell, you decide.
                </p>
                <p>
                  After a wrong try the tutor may hold its hint so you can keep going. If you stay stuck, or press &ldquo;I&rsquo;m Actually
                  Stuck,&rdquo; help comes in stages: a rule cue, a pinpoint check, then a twin example with different numbers. Each one is a question
                  or an example, not the answer.
                </p>
              </li>
              <li>
                <span className="home-steps__n" aria-hidden="true">3</span>
                <h3>Look back at how you worked</h3>
                <p>
                  When you finish, the Thinking Replay shows your thinking time, the mistakes you fixed without a hint, the hints held back, and where help
                  first came in, step by step.
                </p>
                <p>
                  It keeps statuses and timing only, not what you wrote. You can copy a session receipt for your tutor or share a challenge link with a
                  friend.
                </p>
              </li>
            </ol>
            <p className="home-how__note">
              AI checks and questions can be wrong, and a question can give away more than it should. Nothing here has been shown to improve learning.{" "}
              <a href="/method">How the tutor decides when to help</a>
            </p>
            <a className="textlink" href="/practice">
              Paste a Problem &amp; Practice <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section className="band band--white home-tutor" id="tutors" aria-labelledby="tutors-h">
          <div className="wrap g12">
            <Reveal className="c-7">
              <p className="eyebrow">For tutors</p>
              <h2 id="tutors-h">Send your students a practice room.</h2>
              {/* Matches src/practice/TutorRoom.tsx and room.ts: stateless rooms, problem list carried in the link, no live view, receipt pasted by the student. */}
              <p>
                Create a room link and share it with your own students. They open it and start working: no login or account for you or for them.
              </p>
              <ul>
                <li>Add up to 20 problems, one per line, or leave the list empty and students paste their own.</li>
                <li>Each room gets a six-character code that labels the student&rsquo;s session receipt.</li>
                <li>
                  Rooms are not stored. Your problem list travels inside the link, so anyone with the link can read it.
                </li>
                <li>
                  You do not see your students&rsquo; work. There is no live view; at the end a student can copy a short receipt (counts and timing, no
                  problems or answers) and send it to you.
                </li>
              </ul>
              <a className="start__btn" href="/tutor">For Tutors: Create Room Link</a>
            </Reveal>
          </div>
        </section>

        <section className="band band--tint home-research" id="research" aria-labelledby="research-h">
          <div className="wrap g12">
            <Reveal className="c-7">
              <p className="eyebrow">Research and benchmarks</p>
              <h2 id="research-h">The research behind the tutor.</h2>
              <p>
                ARIA is also a student-led research project on when a tutor should step in. The rule that decides when to hold a hint was fit on public
                student logs and tested by offline replay. No study with students has been run, and nothing here has been shown to improve learning.
              </p>
              <ul className="home-research__links">
                <li><a className="textlink" href="/research">Research and results <span aria-hidden="true">→</span></a></li>
                <li><a className="textlink" href="/methodology">Evaluation methodology <span aria-hidden="true">→</span></a></li>
                <li><a className="textlink" href="/pace">ARIA-Pace timing benchmark <span aria-hidden="true">→</span></a></li>
              </ul>
            </Reveal>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
