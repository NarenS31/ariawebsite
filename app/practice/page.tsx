import type { Metadata } from "next";
import { SitePage } from "@/src/AriaExperience";
import PracticeApp from "@/src/practice/PracticeApp";

export const metadata: Metadata = { title: "Practice any problem | ARIA", description: "Free math and physics practice with no sign-in. The tutor asks a question or stays quiet instead of handing over the step." };

export default function PracticePage() {
  return <SitePage><PracticeApp /></SitePage>;
}
