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
      <div className="v2">
        <section className="band band--warm home-how" id="how-it-works" aria-labelledby="how-h">
          <div className="wrap">
            <Reveal className="sechead">
              <p className="eyebrow">How it works</p>
              <h2 id="how-h">Three steps, and the thinking stays yours.</h2>
            </Reveal>
            <ol className="home-steps">
              <li>
                <span className="home-steps__n" aria-hidden="true">1</span>
                <h3>Bring a problem</h3>
                <p>Paste or upload the problem you are working on, or pick one of ARIA&rsquo;s practice problems.</p>
              </li>
              <li>
                <span className="home-steps__n" aria-hidden="true">2</span>
                <h3>Work it one step at a time</h3>
                <p>Write each line yourself. Each step is checked, and when you are stuck you get a hint, not the answer.</p>
              </li>
              <li>
                <span className="home-steps__n" aria-hidden="true">3</span>
                <h3>Look back at how you worked</h3>
                <p>When you finish, a replay shows how the problem went.</p>
              </li>
            </ol>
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
              <p>Create a room link on the tutor page and share it with your students.</p>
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
