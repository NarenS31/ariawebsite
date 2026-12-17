import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { HelpModel, LanguageSignals, PageIntro, SitePage, WatchedStates, Workflow } from "@/src/AriaExperience";
import { StudentValue } from "@/src/HomeSections";
import { DisclosureHash } from "@/src/system/DisclosureHash";
import "@/src/system/content-linear.css";

export const metadata: Metadata = shareMeta("/method", "Method | ARIA Research Initiative", "How the ARIA practice tutor works: each step is checked, a timing policy decides when to stay quiet, and a four-stage ladder escalates from Productive Struggle — Hints Held to a rule cue, a pinpoint check, and a twin example.");

export default function MethodPage() {
  return (
    <SitePage theme="dark">
      <div className="clin clin--method">
      <PageIntro kicker="Method" title="How the tutor decides what to do.">
        A policy that treats staying quiet as a decision, and a four-stage ladder for when it
        does speak: Productive Struggle — Hints Held, Rule cue, Pinpoint check, and Twin example
        (the same labels the practice workspace shows during a session). This page describes the
        current <a href="/practice">/practice</a>{" "}tutor; sections labelled &ldquo;Summit demo
        (October 2026)&rdquo; keep the description of the earlier summit build. The timing model behind the policy is
        documented on the <a href="/pace">ARIA-Pace page</a>.
      </PageIntro>
      <DisclosureHash />
      <StudentValue collapsible />
      <Workflow collapsible />
      <HelpModel collapsible />
      <WatchedStates collapsible />
      <LanguageSignals collapsible />
      </div>
    </SitePage>
  );
}
