import type { Metadata } from "next";
import TeamPage from "@/src/v2/TeamPage";

export const metadata: Metadata = {
  title: "Team | ARIA Research Initiative",
  description:
    "The two student researchers behind ARIA.",
  openGraph: {
    type: "website",
    title: "Team | ARIA Research Initiative",
    description: "The two student researchers behind ARIA.",
    siteName: "ARIA Research Initiative",
    images: [{ url: "/og/aria-team.png", width: 1200, height: 630, alt: "ARIA research team: Naren Saravanan and Karthik Malireddy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Team | ARIA Research Initiative",
    description: "The two student researchers behind ARIA.",
    images: ["/og/aria-team.png"],
  },
};

export default function Team() {
  return <TeamPage />;
}
