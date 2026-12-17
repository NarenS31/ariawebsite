import type { Metadata } from "next";
import { HOME_DESCRIPTION, HOME_IMAGE, HOME_TITLE, shareMeta } from "@/src/shareMeta";
import HomePage from "@/src/v2/HomePage";

export const metadata: Metadata = shareMeta("/", HOME_TITLE, HOME_DESCRIPTION, HOME_IMAGE);

export default function Home() {
  return <HomePage />;
}
