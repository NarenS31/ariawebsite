// The date the site's content was last reviewed. Bump it when you change page copy; the footer and the
// research-page datelines read it, so no page carries a hand-typed "last updated" month.
export const SITE_UPDATED = "2026-12-16";

const asUtc = () => new Date(`${SITE_UPDATED}T00:00:00Z`);

/** "December 16, 2026". Formatted in UTC so server and browser render the same text. */
export const siteUpdatedLong = (): string =>
  asUtc().toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

/** "December 2026". */
export const siteUpdatedMonth = (): string =>
  asUtc().toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long" });
