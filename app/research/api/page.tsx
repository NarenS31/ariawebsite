import type { Metadata } from "next";
import IntegrateSection from "@/src/sandbox/IntegrateSection";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = {
  title: "API | ARIA Research Initiative",
  description:
    "A zero-dependency Python package and a stateless endpoint that run the same frozen ARIA-Pace policy.",
};

export default function Page() {
  return (
    <ResearchShell active="api">
      <IntegrateSection />
      <ResearchNext href="/research/background" label="Background" />
    </ResearchShell>
  );
}
