import type { Metadata } from "next";
import "../src/hallmark.css";
import "../src/editorial.css";
import "../src/v2/v2.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aria-learning.org"),
  icons: { icon: "/aria-symbol.svg", apple: "/aria-symbol.svg" },
  title: "ARIA | When should a math tutor step in?",
  description:
    "ARIA is a student-led research initiative studying when a math tutor should intervene and when it should stay quiet. In the free practice tutor, each step is checked against an answer key, by an AI verdict, or by the student's own check, and a timing model fit on real student logs decides whether to help. Results are from log replay, not classroom studies.",
  applicationName: "ARIA Research Initiative",
  openGraph: {
    type: "website",
    title: "ARIA | When should a math tutor step in?",
    description:
      "A research prototype that checks each math step (answer key, AI verdict, or the student's own check) and decides when to offer a hint. Evaluated on real student logs; no classroom claims.",
    siteName: "ARIA Research Initiative",
  },
  twitter: {
    card: "summary",
    title: "ARIA | When should a math tutor step in?",
    description:
      "A research prototype that checks each math step (answer key, AI verdict, or the student's own check) and decides when to offer a hint. Evaluated on real student logs; no classroom claims.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
