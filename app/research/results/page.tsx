import type { Metadata } from "next";
import { Research } from "@/src/AriaExperience";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = {
  title: "Results | ARIA Research Initiative",
  description:
    "Two kinds of evidence so far: development checks on synthetic text and an offline replay of real student logs. Neither is a learning result.",
};

export default function Page() {
  return (
    <ResearchShell active="results">
      <Research />
      <ResearchNext href="/research/limitations" label="Limitations" />
    </ResearchShell>
  );
}
