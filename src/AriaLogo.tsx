/** The ARIA wordmark. Both tones are in the markup; the page's data-theme picks one in CSS (src/system.css). */
export default function AriaLogo() {
  return <span className="aria-logo">
    <img className="aria-logo__img aria-logo__img--light" src="/brand/aria-wordmark-light.svg" width="108" height="32" alt="ARIA" />
    <img className="aria-logo__img aria-logo__img--dark" src="/brand/aria-wordmark-dark.svg" width="108" height="32" alt="" aria-hidden="true" />
    <small className="aria-logo__sub">Research Initiative</small>
  </span>;
}
