import type { Metadata } from "next";
import { shareMeta } from "@/src/shareMeta";
import RoadmapPage from "@/src/v2/RoadmapPage";

export const metadata: Metadata = shareMeta("/roadmap", "Roadmap | ARIA Research Initiative", "ARIA's five research phases in order, the current one marked, and the ethics gates before any work with students.");

export default function Roadmap() {
  return <RoadmapPage />;
}
