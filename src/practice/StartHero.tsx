import "./practice.css";
import "./hero.css";
import { BlurIn } from "../system/BlurIn";
import { HeroTilt } from "../system/HeroTilt";
import { HeroMark3D } from "../system/HeroMark3D";
import { HeroDemo } from "../system/HeroDemo";

/** Homepage hero: what you can do here, in one look. The screenshot is the real /practice workspace on a bank problem. */
export default function StartHero({ dark = false }: { dark?: boolean }) {
  const H1 = "Work through math problems yourself, with hints instead of the answer.";
  return (
    <section className={`start${dark ? " start--dark" : ""}`} aria-labelledby="start-h">
      <div className="start__wrap">
        <div className="start__copy">
          <p className="start__label">Math practice with guided hints</p>
          {dark ? <BlurIn as="h1" id="start-h" text={H1} /> : <h1 id="start-h">{H1}</h1>}
          <p className="start__sub">Paste a screenshot of the problem you are stuck on, or type it, then solve it one step at a time.</p>
          <div className="start__cta">
            <a className={dark ? "sys-btn sys-btn--gold" : "start__btn start__btn--primary"} href="/practice">Paste a problem and practice</a>
            <a className={dark ? "sys-btn sys-btn--ghost" : "start__btn"} href="/tutor">For tutors: create a room link</a>
          </div>
          <p className="start__research">
            Our paper was accepted to CALE-AI 2027, a peer-reviewed workshop at AAAI-27. A replay of past student practice logs, not a classroom study. No study with students has been run yet.{" "}
            <a href="/research/paper">See the research →</a>
          </p>
        </div>
        {/* The 3D A sits in the empty space beside the headline (not over the demo window). */}
        {dark ? <HeroMark3D /> : null}
        <div className="start__stage">
        <HeroTilt off={!dark}>
        {dark ? <div className="start__shot start__shot--demo"><HeroDemo /></div> : (
        <figure className="start__shot">
          {/* Real /practice output, captured at 1280px wide on the bank problem "Expand (x + 3)^2" (no AI key set, so the hint is the
              scripted Stage 2 cue). The left column's problem box is stacked above the right column's step card, same scale, so it reads
              at hero size; nothing else is edited. Recapture with the scratch script described in the commit message if the UI changes. */}
          <img
            src="/images/practice-hero.webp"
            width={1272}
            height={674}
            alt="The ARIA practice workspace on the problem Expand (x + 3)². The student's step 1, x² + 9, is marked Check Sign or Algebra, and the tutor replies with a Stage 2 rule cue, a question instead of the answer: What name would you give the technique this problem is built for?"
          />
        </figure>
        )}
        </HeroTilt>
        </div>
      </div>
    </section>
  );
}
