# Adult validation study (`/study`): engineering notes

**Status: draft. Do not open to participants until an ethics review (IRB or equivalent) has been obtained and its reference is set in `NEXT_PUBLIC_STUDY_ETHICS_REF`.** The consent screen shows "NOT YET ASSIGNED" until then.

## Gating
- `STUDY_ENABLED=true|false`. Default: **off in production, on locally**. The page and both API routes return "not open" / 404 when off.
- `STUDY_STORE=db|jsonl`. Default: Neon in production, `data/study/*.jsonl` (gitignored) in development, so local testing never touches the database even when `DATABASE_URL` is set.

## Design
- Condition is assigned 50/50 on the server (`crypto.randomInt`) when the participant clicks through the 18+ consent: `aria_pace` (frozen quiet gate) or `immediate_baseline` (hint after every verified wrong step).
- The unit the policy was fit on is the first try on each problem. Eight problems (the featured ones from the SymPy-verified bank) are shuffled per participant, so the gate (attempts 3 to 9) applies from the third problem on.
- Both arms: "Ask for a hint" is always available (`hint_triggered_by = user_request`); a tutor-initiated hint is `system`.
- `keystroke_pause_ms` and `first_response_ms` are covariates; the policy never reads them.
- Answers are checked in the browser (`src/study/check.ts`), against reference answers exported from the bank. `npm run check:answers` verifies all 30 problems.
- Policy parity with the Python SDK: `npm run check:parity` (750 sequences x 3 profiles).

## Data
`db/002_study_events.sql` (apply in the Neon SQL editor): `study_participants` and `study_events`. No names, emails, IP addresses or user agents; independent of `interest_signups`. One row per problem, written when the two 1 to 5 ratings are submitted. Participants can download their own log (JSONL) at the end.

## Not claimed
Nothing here measures learning. The study compares perceived helpfulness and annoyance, and solve behaviour, between two timing rules.
