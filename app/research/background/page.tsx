import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { IdeasBuildOn, Inspiration } from "@/src/AriaExperience";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = shareMeta("/research/background", "Background | ARIA Research Initiative", "The learning-sciences research that motivates ARIA, each listed with what ARIA does not test.");

export default function Page() {
  return (
    <ResearchShell active="background">
      <IdeasBuildOn />
      <Inspiration />
    </ResearchShell>
  );
}
