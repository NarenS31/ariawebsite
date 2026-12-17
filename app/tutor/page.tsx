import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { SitePage } from "@/src/AriaExperience";
import TutorRoom from "@/src/practice/TutorRoom";

export const metadata: Metadata = shareMeta("/tutor", "Tutor practice rooms | ARIA", "Create a free practice room link for your students. No accounts.");

export default function TutorPage() {
  return <SitePage><TutorRoom /></SitePage>;
}
