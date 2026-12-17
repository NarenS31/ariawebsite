"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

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

/** One pill sits under the current tab and glides to whichever tab you point at, then back (Linear-style).
 *  Across pages it carries a view-transition name, so it slides from the old tab to the new one instead of jumping.
 *  Without JavaScript the current tab is still marked (aria-current styling). */
export function ResearchNav({ active }: { active: ResearchSlug }) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);

  const place = (el: HTMLElement | null, animate: boolean) => {
    const pill = pillRef.current, list = listRef.current;
    if (!pill || !list) return;
    if (!el) { pill.style.opacity = "0"; return; }
    const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
    pill.classList.toggle("is-instant", !animate);
    pill.style.width = `${r.width}px`;
    pill.style.transform = `translateX(${r.left - lr.left + list.scrollLeft}px)`;
    pill.style.opacity = "1";
  };
  const current = () => listRef.current?.querySelector<HTMLElement>('a[aria-current="page"]') ?? null;

  /** On phones the tab row scrolls sideways: fade whichever edge has more tabs beyond it. */
  const updateFade = () => {
    const list = listRef.current;
    if (!list) return;
    const max = list.scrollWidth - list.clientWidth;
    list.dataset.fadeStart = String(max > 1 && list.scrollLeft > 1);
    list.dataset.fadeEnd = String(max > 1 && list.scrollLeft < max - 1);
  };

  useLayoutEffect(() => {
    const list = listRef.current, el = current();
    // Bring the current tab into view inside the row only (scrollIntoView could also move the page).
    if (list && el && list.scrollWidth > list.clientWidth) {
      const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect();
      const left = r.left - lr.left + list.scrollLeft;
      list.scrollLeft = Math.max(0, left - (list.clientWidth - r.width) / 2);
    }
    place(el, false);
    list?.classList.add("has-pill");
    updateFade();
  }, [active]);

  useEffect(() => {
    const onResize = () => { place(current(), false); updateFade(); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <nav className="rnav" aria-label="Research">
      <div className="rnav__in">
        <a className="rnav__title" href="/research" aria-current={active === "" ? "page" : undefined}>Research</a>
        <ul
          className="rnav__list"
          ref={listRef}
          onScroll={updateFade}
          onPointerLeave={() => place(current(), true)}
        >
          <span className="rnav__pill" ref={pillRef} aria-hidden="true" />
          {RESEARCH_PAGES.filter((p) => p.slug !== "").map((p) => (
            <li key={p.slug}>
              <a
                href={`/research/${p.slug}`}
                aria-current={p.slug === active ? "page" : undefined}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") place(e.currentTarget, true); }}
                onFocus={(e) => place(e.currentTarget, true)}
                onBlur={() => place(current(), true)}
              >
                {p.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
