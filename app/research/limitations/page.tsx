import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { Limitations, TestingNext } from "@/src/AriaExperience";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = shareMeta("/research/limitations", "Limitations | ARIA Research Initiative", "What the current evidence does not show, and the questions log replay cannot answer.");

export default function Page() {
  return (
    <ResearchShell active="limitations">
      <Limitations />
      <TestingNext />
      <ResearchNext href="/research/try" label="Try it" />
    </ResearchShell>
  );
}
