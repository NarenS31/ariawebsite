import type { Metadata } from "next";
import { IdeasBuildOn, Inspiration } from "@/src/AriaExperience";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = {
  title: "Background | ARIA Research Initiative",
  description:
    "The learning-sciences research that motivates ARIA, each listed with what ARIA does not test.",
};

export default function Page() {
  return (
    <ResearchShell active="background">
      <IdeasBuildOn />
      <Inspiration />
    </ResearchShell>
  );
}
