import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import TeamPage from "@/src/v2/TeamPage";

export const metadata: Metadata = shareMeta("/team", "Team | ARIA Research Initiative", "The two student researchers behind ARIA.", {
  url: "/og/aria-team.png",
  alt: "ARIA research team: Naren Saravanan and Karthik Malireddy",
});

export default function Team() {
  return <TeamPage />;
}
