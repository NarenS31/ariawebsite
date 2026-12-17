import type { Metadata } from "next";
import Sandbox from "@/src/sandbox/Sandbox";
import { ResearchShell, ResearchNext } from "@/src/research/ResearchShell";

export const metadata: Metadata = {
  title: "Try it | ARIA Research Initiative",
  description:
    "Replay three scripted sessions and watch two tutoring policies decide on the same answers.",
};

export default function Page() {
  return (
    <ResearchShell active="try">
      <Sandbox />
      <ResearchNext href="/research/api" label="API" />
    </ResearchShell>
  );
}
