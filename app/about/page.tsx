import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import AboutPage from "@/src/v2/AboutPage";

export const metadata: Metadata = shareMeta("/about", "About | ARIA Research Initiative", "ARIA's mission, what the project is, why it is limited to mathematics, and what it does and does not claim.");

export default function About() {
  return <AboutPage />;
}
