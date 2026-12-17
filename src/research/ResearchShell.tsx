import type { ReactNode } from "react";
import { SitePage } from "../AriaExperience";
import { ResearchNav, type ResearchSlug } from "./ResearchNav";
import "./research-linear.css";

/** Every research page: the dark site shell, the research sub-menu, then the page's own content. */
export function ResearchShell({ active, children }: { active: ResearchSlug; children: ReactNode }) {
  return (
    <SitePage theme="dark">
      <ResearchNav active={active} />
      <div className="rpage">{children}</div>
    </SitePage>
  );
}

/** Small "next page" link at the bottom of each research page, so the sequence can be read in order. */
export function ResearchNext({ href, label }: { href: string; label: string }) {
  return (
    <p className="rnext">
      <a href={href}>
        <span className="sys-label">Next</span>
        <span className="rnext__label">{label} <span aria-hidden="true">→</span></span>
      </a>
    </p>
  );
}
