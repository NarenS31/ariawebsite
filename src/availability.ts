/* The messages a route returns when its storage is not configured. Shared by the API routes (POST replies)
   and the forms (shown before a visitor starts), so the wording lives in one place. */
export const JOIN_UNAVAILABLE = "Sign-ups are temporarily unavailable.";
export const ACTIVITY_UNAVAILABLE = "Sharing is temporarily unavailable. Your answers were not sent.";
export const KEYS_UNAVAILABLE = "Could not issue a key right now.";

/** Join and activity need only a database URL. Server-side only (the browser never has it). */
export const databaseConfigured = () => Boolean(process.env.DATABASE_URL);

/** Reply to GET on a form's route: whether the required configuration is present. Nothing else; never cached. */
export function availabilityResponse(available: boolean, headers: Record<string, string> = {}) {
  return Response.json({ available }, { headers: { ...headers, "Cache-Control": "no-store" } });
}
