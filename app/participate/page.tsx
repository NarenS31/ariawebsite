import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { SitePage } from "@/src/AriaExperience";
import "@/src/system/forms-linear.css";
import ParticipationForm from "../../src/ParticipationForm";

export const metadata: Metadata = shareMeta("/participate", "For Educators | ARIA", "Help plan a reviewed classroom evaluation of ARIA.");

export default function ParticipatePage() {
  return <SitePage theme="dark"><div className="methodology-page outreach-page forms-lin">
    <article className="methodology-note">
      <header className="methodology-hero"><p className="kicker">For educators</p><h1>Help shape ARIA’s classroom evaluation.</h1><p>Tell us what would make a math tutor useful in your classroom. We are seeking school partners to help define a small, reviewed study.</p><div className="methodology-status"><span>Planning stage</span><strong>Pilot enrollment is not open</strong><small>Readiness checks and school approval come before student sessions.</small></div></header>
      <section className="methodology-section"><h2>A small study, planned together.</h2><p>The proposed format is 2–3 sessions of 30–45 minutes, focused on typed mathematics from algebra through calculus. Session length, tasks, and participation would be agreed with the school.</p><p>Educators would help choose useful measures and review the support ARIA provides. The team works from Waxhaw, North Carolina (Eastern Time); support arrangements would be agreed before a study starts.</p><a href="/activity">Try the two-minute “Would you step in?” preview →</a></section>
      <section className="methodology-section"><h2>What must be ready first.</h2><ul><li>We must verify offline operation and document how data is handled.</li><li>We must test the teacher summary for each session.</li><li>We must freeze the demo and complete release checks.</li><li>The school must approve the consent process, and any required research review must be complete.</li><li>We must agree on the class, room, laptop setup, and adult point of contact.</li></ul><p>Offline operation, teacher summaries, and specific privacy guarantees will be offered only after these checks are complete.</p></section>
      <section className="methodology-section" id="request"><h2>Start a planning conversation.</h2><p>This is an expression of interest, not a commitment to run a pilot.</p><ParticipationForm /></section>
      <footer className="methodology-footer"><a href="/join">Join ARIA</a><a href="/researchers">For researchers</a><a href="/">Back to ARIA</a></footer>
    </article>
  </div></SitePage>;
}
