import type { Metadata } from "next";
import { Limitations, TestingNext } from "@/src/AriaExperience";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = {
  title: "Limitations | ARIA Research Initiative",
  description:
    "What the current evidence does not show, and the questions log replay cannot answer.",
};

export default function Page() {
  return (
    <ResearchShell active="limitations">
      <Limitations />
      <TestingNext />
      <ResearchNext href="/research/try" label="Try it" />
    </ResearchShell>
  );
}
