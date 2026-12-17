import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import IntegrateSection from "@/src/sandbox/IntegrateSection";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = shareMeta("/research/api", "API | ARIA Research Initiative", "A zero-dependency Python package and a stateless endpoint that run the same frozen ARIA-Pace policy.");

export default function Page() {
  return (
    <ResearchShell active="api">
      <IntegrateSection />
      <ResearchNext href="/research/background" label="Background" />
    </ResearchShell>
  );
}
