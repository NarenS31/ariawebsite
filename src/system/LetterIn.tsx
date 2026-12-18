"use client";

import { useEffect, useRef, useState } from "react";

/** Heading text that blurs in letter by letter the first time it scrolls into view.
 *  Server HTML and no-JS show it plainly; headings already on screen at load are left alone; off under reduced motion.
 *  Screen readers read the whole text once (the letters are aria-hidden). Words never break across lines. */
export function LetterIn({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [state, setState] = useState<"plain" | "armed" | "in">("plain");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState("armed");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setState("in");
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (state === "plain") return <span ref={ref}>{text}</span>;
  let i = 0;
  const step = Math.min(8, 220 / Math.max(1, text.replace(/\s/g, "").length)); // ms per letter, total stagger <= 0.22 s (fast: readable in about half a second)
  return (
    <span ref={ref} className={`letterin letterin--${state}`}>
      <span className="sys-sr">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((w, wi, all) => (
          <span key={wi}>
            <span className="letterin__word">
              {[...w].map((c, ci) => <span key={ci} className="letterin__c" style={{ ["--i" as string]: i++, ["--step" as string]: `${step}ms` }}>{c}</span>)}
            </span>
            {wi < all.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
