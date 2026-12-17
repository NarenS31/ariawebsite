import type { ReactNode } from "react";

/** Progressive disclosure for long sections: a native <details> whose summary is an icon-only hairline row (the
 *  section's heading and lead stay above it, so no new visible words are needed; `label` is its accessible name).
 *  Works without JS, opens with Enter or Space, and browsers' find-in-page can open it. Links to an id inside it
 *  are opened by <DisclosureHash />. Styles: src/system/disclosure.css. */
export function More({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <details className={`more ${className}`.trim()}>
      <summary className="more__sum" aria-label={label}>
        <span className="more__chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" focusable="false">
            <path d="M3 5.25 7 9.25l4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <div className="more__body">{children}</div>
    </details>
  );
}
