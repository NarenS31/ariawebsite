import { SitePage } from "../AriaExperience";
import { Reveal } from "./motion";
import { HeroTilt } from "../system/HeroTilt";

// TODO(team): confirm role titles and add the bios (set `bio`; the bio block stays hidden until then).
const people = [
  {
    name: "Naren Saravanan",
    role: "Co-founder & researcher", // TODO: confirm role text with Naren and Karthik
    email: "11narensara11@gmail.com",
    photo: "/naren-saravanan.webp",
    photoPosition: "center 25%",
    bio: "", // TODO: Naren writes a 2–3 sentence bio
  },
  {
    name: "Karthik Malireddy",
    role: "Co-founder & researcher", // TODO: confirm role text with Naren and Karthik
    email: "malireddykarthikeya@gmail.com",
    photo: "/karthik-malireddy.webp",
    photoPosition: "center 0%",
    bio: "", // TODO: Karthik writes a 2–3 sentence bio
  },
];

export default function TeamPage() {
  return (
    <SitePage theme="dark">
      <div className="v2 team-page">
        <header className="band pagehead team-head">
          <div className="wrap">
            <p className="eyebrow">ARIA Research Initiative</p>
            <h1>Research team</h1>
            <p className="lede">Naren Saravanan and Karthik Malireddy, Marvin Ridge High School, Waxhaw, North Carolina.</p>
          </div>
        </header>

        <section className="band band--white" id="people">
          <div className="wrap">
            <ul className="people">
              {people.map((p, i) => (
                <Reveal as="li" className="people__item" key={p.name} delay={i * 80}>
                  <HeroTilt className="person" strength={0.55} light>
                  <div className="person__photo">
                    {/* TODO(team): replace with the final portrait; alt text should describe the photo */}
                    <img src={p.photo} alt={p.name} width={320} height={320} loading="lazy" style={{ objectPosition: p.photoPosition }} />
                  </div>
                  <div className="person__body">
                    <h2>{p.name}</h2>
                    <p className="person__role">{p.role}</p>
                    {/* Authorship as listed on /research/paper. */}
                    <p className="person__paper">
                      Co-author, <a href="/research/paper">Evaluating Hint Timing from Logs</a> (CALE-AI 2027)
                    </p>
                    {p.bio && <p className="person__bio">{p.bio}</p>}
                    <a className="textlink" href={`mailto:${p.email}`}>
                      {p.email}
                    </a>
                  </div>
                  </HeroTilt>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <p className="wrap team-join">
          Want to get involved? <a className="textlink" href="/join">Join ARIA →</a>
        </p>
      </div>
    </SitePage>
  );
}
