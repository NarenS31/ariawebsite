import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { SitePage } from "@/src/AriaExperience";
import "@/src/system/home-linear.css";

export const metadata: Metadata = shareMeta("/updates", "Updates | ARIA Research Initiative", "What has changed on ARIA, newest first: the tutor, the ARIA-Pace research and the site.");

// Every entry is dated from the project's git history (the commit that shipped it) or, where marked,
// from wording already on the site. Month-only where no exact date is recorded.
const UPDATES: { date: string; iso: string; title: string; body: string; href?: string; link?: string }[] = [
  { date: "Dec 18, 2026", iso: "2026-12-18", title: "Light mode, shorter pages and a faster site", body: "A light/dark switch on every page; long pages folded into sections you can open; link previews for every page; and faster loading on phones. /practice and /tutor got a cleaner look." },
  { date: "Dec 17, 2026", iso: "2026-12-17", title: "A new site design", body: "A darker, calmer layout; Product, Research and About menus in the header; research split into its own pages; a live demo of the tutor on the home page.", href: "/", link: "See the home page" },
  { date: "Dec 9, 2026", iso: "2026-12-09", title: "Screenshots, photos and a four-stage hint ladder", body: "The practice tutor accepts pasted screenshots and photos, escalates help through four stages (Hold, Rule cue, Pinpoint, Twin), and ends with a Thinking Replay.", href: "/practice", link: "Try practice" },
  { date: "December 2026", iso: "2026-12", title: "Paper accepted to CALE-AI 2027", body: "Evaluating Hint Timing from Logs was accepted at CALE-AI 2027, a workshop at AAAI-27 (non-archival).", href: "/research/paper", link: "About the paper" },
  { date: "Dec 3, 2026", iso: "2026-12-03", title: "Practice with no login, and tutor room links", body: "A free practice workspace that needs no account, and room links tutors can send to their own students.", href: "/tutor", link: "Create a room link" },
  { date: "Dec 2, 2026", iso: "2026-12-02", title: "ARIA-Pace sandbox and API", body: "A replay sandbox for the timing rule, a public endpoint that runs the same frozen policy, and free API keys.", href: "/research/try", link: "Try the sandbox" },
  { date: "Oct 24, 2026", iso: "2026-10-24", title: "Presented at the Khan Lab School AI in Education Summit", body: "ARIA was presented at the Khan Lab School AI in Education Summit (October 24, 2026).", href: "/roadmap#summit", link: "Summit record" },
  { date: "Oct 23, 2026", iso: "2026-10-23", title: "Site redesign and team page", body: "Redesigned home, about, ARIA-Pace and roadmap pages, and a new team page.", href: "/team", link: "Meet the team" },
  { date: "Oct 16, 2026", iso: "2026-10-16", title: "ARIA-Pace research page", body: "The timing rule, its locked-test results and its limitations, published in one place.", href: "/pace", link: "Read ARIA-Pace" },
  { date: "Jul 28, 2026", iso: "2026-07-28", title: "ARIA research website launched", body: "The first version of this site." },
];

export default function UpdatesPage() {
  return (
    <SitePage theme="dark">
      <div className="home-lin">
        <section className="updates sys-wrap" aria-labelledby="updates-h">
          <p className="sys-label">Updates</p>
          <h1 id="updates-h">What has changed on ARIA.</h1>
          <p className="updates__lede">The tutor, the ARIA-Pace research and the site, newest first.</p>
          <ol className="updates__list">
            {UPDATES.map((u) => (
              <li key={u.iso + u.title} className="updates__item">
                <time className="updates__date" dateTime={u.iso}>{u.date}</time>
                <div className="updates__body">
                  <h2>{u.title}</h2>
                  <p>{u.body}</p>
                  {u.href ? <a href={u.href}>{u.link} <span aria-hidden="true">→</span></a> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </SitePage>
  );
}
