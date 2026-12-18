import type { NextConfig } from "next";

// Files in public/ keep their names when they change, so they are served with max-age=0 and every repeat visit
// revalidates each one (a round trip per image or logo, about 0.5 s apiece on a slow phone connection). Let browsers reuse
// them for an hour, then serve the cached copy while refreshing it in the background for a day: a changed image still
// reaches everyone within a day. Hashed build files (/_next/static) are already cached for a year by Next.js.
const PUBLIC_ASSET_CACHE = "public, max-age=3600, stale-while-revalidate=86400";

const nextConfig: NextConfig = {
  // /method ("How the tutor decides") was merged into /methodology as its own section; old links land on that section.
  async redirects() {
    return [{ source: "/method", destination: "/methodology#how-the-tutor-decides", permanent: true }];
  },
  async headers() {
    return ["/images/:path*", "/brand/:path*", "/demo/:path*", "/:file([^/]+\\.(?:svg|webp|jpg|png))"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: PUBLIC_ASSET_CACHE }],
    }));
  },
};

export default nextConfig;
