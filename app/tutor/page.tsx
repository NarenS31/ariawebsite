import type { Metadata } from "next";
import { SitePage } from "@/src/AriaExperience";
import TutorRoom from "@/src/practice/TutorRoom";

export const metadata: Metadata = { title: "Tutor practice rooms | ARIA", description: "Create a free practice room link for your students. No accounts." };

export default function TutorPage() {
  return <SitePage><TutorRoom /></SitePage>;
}
