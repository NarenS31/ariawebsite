/** The ARIA wordmark. tone="dark" is the reversed mark for dark pages (docs/brand-foundation.md). */
export default function AriaLogo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return <span className="aria-logo">
    <img src={`/brand/aria-wordmark-${tone}.svg`} width="108" height="32" alt="ARIA" />
    <small className="aria-logo__sub">Research Initiative</small>
  </span>;
}
