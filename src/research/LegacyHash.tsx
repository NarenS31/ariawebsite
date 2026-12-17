"use client";

import { useEffect } from "react";

/** Old links like /research#paper or /research#sandbox pointed at sections of the single long page.
 *  Send them to the page that now holds that section. */
const MAP: Record<string, string> = {
  paper: "/research/paper",
  research: "/research/results",
  evidence: "/research/results",
  limitations: "/research/limitations",
  "testing-next": "/research/limitations#testing-next",
  sandbox: "/research/try",
  integrate: "/research/api",
  ideas: "/research/background#ideas",
  inspiration: "/research/background#inspiration",
};

export function LegacyHash() {
  useEffect(() => {
    const to = MAP[window.location.hash.slice(1)];
    if (to) window.location.replace(to);
  }, []);
  return null;
}
