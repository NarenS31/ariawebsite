import type { ReactNode } from "react";

const Chevron = () => (
  <span className="more__chev" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 14 14" focusable="false">
      <path d="M3 5.25 7 9.25l4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);
export { Chevron as MoreChevron };

/** Progressive disclosure for long sections (styles: src/system/disclosure.css). Two forms, no new visible words:
 *  - `head`: the section's own eyebrow and heading are the <summary>, a full-width row with a chevron. Native, so it
 *    works without JS; the accessible name is the visible heading.
 *  - no `head`: the toggle is the section's heading row elsewhere (<MoreToggle controls={id}>), used where a lead
 *    paragraph stays visible between the heading and the rest. The <summary> here is then only a no-JS fallback
 *    (hidden once html[data-js] is set), named by `label`.
 *  Links to an id inside are opened by <DisclosureHash />. */
export function More({ head, label, id, children, className = "" }: { head?: ReactNode; label?: string; id?: string; children: ReactNode; className?: string }) {
  return (
    <details className={`more ${head ? "more--head" : "more--ext"} ${className}`.trim()} id={id}>
      {head ? (
        <summary className="more__sum more__sum--head">
          <span className="more__head">{head}</span>
          <Chevron />
        </summary>
      ) : (
        <summary className="more__sum more__sum--bar" aria-label={label}>
          <Chevron />
        </summary>
      )}
      <div className="more__body">{children}</div>
    </details>
  );
}
