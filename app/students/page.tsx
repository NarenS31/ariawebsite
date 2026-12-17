import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { SitePage } from "@/src/AriaExperience";
import "@/src/system/forms-linear.css";
import StudentSurvey from "../../src/StudentSurvey";

export const metadata: Metadata = shareMeta("/students", "Student Experience | ARIA", "Three optional questions about what math help you would use.");

export default function StudentsPage() {
  return <SitePage theme="dark"><div className="methodology-page outreach-page forms-lin">
    <article className="methodology-note">
      <header className="methodology-hero"><p className="kicker">Student experience</p><h1>What math help would you actually use?</h1><p>Answer three optional questions about your preferences. You can keep or download your responses; nothing is sent to ARIA.</p></header>
      <section className="methodology-section"><StudentSurvey /></section>
      <footer className="methodology-footer"><a href="/">Back to ARIA</a></footer>
    </article>
  </div></SitePage>;
}
