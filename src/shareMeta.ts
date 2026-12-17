import type { Metadata } from "next";
import shareImages from "./shareImages.json";

// Share previews (Open Graph and Twitter cards) for one page, built from the page's own title and description so the
// preview cannot drift from them. The image and its alt text (the image's heading) come from src/shareImages.json,
// which scripts/gen-og.cjs also reads to draw public/og/*.png.

export const SITE_NAME = "ARIA Research Initiative";

// Homepage (and site default) text. Page, OG and Twitter share these so they cannot drift apart.
export const HOME_TITLE = "ARIA | Math practice with hints, not answers";
export const HOME_DESCRIPTION =
  "Practice math problems step by step with guided hints, and create room links for tutoring sessions.";
export const HOME_IMAGE = { url: "/og/aria-home.png", alt: "ARIA Research Initiative: When should a math tutor stay quiet?" };

type ShareImage = { url: string; alt: string };

export function shareMeta(path: string, title: string, description: string, image?: ShareImage): Metadata {
  const listed = (shareImages as Record<string, { image: string; heading: string }>)[path];
  const img = image ?? (listed ? { url: listed.image, alt: listed.heading } : undefined);
  if (!img) throw new Error(`shareMeta: no share image for ${path} in src/shareImages.json`);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      images: [{ url: img.url, width: 1200, height: 630, alt: img.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: img.url, alt: img.alt }],
    },
  };
}
