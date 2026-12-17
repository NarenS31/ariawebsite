import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import { SitePage } from "@/src/AriaExperience";
import PracticeApp from "@/src/practice/PracticeApp";

export const metadata: Metadata = shareMeta("/practice", "Practice any problem | ARIA", "Free math and physics practice with no sign-in. The tutor asks a question or stays quiet instead of handing over the step.");

export default function PracticePage() {
  return <SitePage><PracticeApp /></SitePage>;
}
