import type { Metadata } from "next";
import StudyApp from "@/src/study/StudyApp";
import { studyEnabled } from "@/src/study/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Adult validation study | ARIA", robots: { index: false } };

export default function StudyPage() {
  if (!studyEnabled()) {
    return (
      <main style={{ maxWidth: "40rem", margin: "4rem auto", padding: "0 1rem" }}>
        <h1>The adult validation study is not open yet</h1>
        <p>We are not recruiting right now. See the <a href="/pace">ARIA-Pace page</a> for the research this will test.</p>
      </main>
    );
  }
  return <StudyApp />;
}
