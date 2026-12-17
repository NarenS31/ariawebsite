/** Research sub-menu: sticky under the site header, like a product site's section nav. One page per topic. */
export const RESEARCH_PAGES = [
  { slug: "", label: "Overview" },
  { slug: "paper", label: "Paper" },
  { slug: "results", label: "Results" },
  { slug: "limitations", label: "Limitations" },
  { slug: "try", label: "Try it" },
  { slug: "api", label: "API" },
  { slug: "background", label: "Background" },
] as const;

export type ResearchSlug = (typeof RESEARCH_PAGES)[number]["slug"];

export function ResearchNav({ active }: { active: ResearchSlug }) {
  return (
    <nav className="rnav" aria-label="Research">
      <div className="rnav__in">
        <a className="rnav__title" href="/research" aria-current={active === "" ? "page" : undefined}>Research</a>
        <ul className="rnav__list">
          {RESEARCH_PAGES.filter((p) => p.slug !== "").map((p) => (
            <li key={p.slug}>
              <a href={`/research/${p.slug}`} aria-current={p.slug === active ? "page" : undefined}>{p.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
