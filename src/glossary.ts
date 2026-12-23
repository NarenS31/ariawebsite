/** Plain-language definitions for research terms, shown by <Term> (src/system/Term.tsx). Wording follows the CALE-AI paper's
 *  definitions; approved by the owner on 2026-12-18 as "jargon definitions". Keep each to one or two short sentences. */
export const GLOSSARY = {
  "held-out": "Kept aside while the model was built and tuned, then used only to test it.",
  "offline-replay": "Running the rule over past practice logs to see what it would have done. It can't show how students would have reacted.",
  "skill-sequence": "One student's work on one problem set for one skill.",
  "missed-help": "A stuck sequence that had a chance for a hint but got none before try 10.",
  "knowledge-tracing": "Estimating, answer by answer, how likely a student is to have learned a skill.",
  "locked-test": "A test run once, with every setting fixed in advance, so the results couldn't be tuned to it.",
  "wheel-spinning": "Practising a skill without mastering it. Here: no 3 correct answers in a row within the first 10 tries.",
  "bkt": "Bayesian Knowledge Tracing: a model that updates, after each answer, the chance a student has learned a skill.",
  "jitai": "Just-in-time adaptive intervention: at each decision point, choosing whether to act now or wait, based on what the system can see.",
  "stuck-risk": "The estimated chance the student won't master the skill by try 10.",
} as const;
export type GlossaryKey = keyof typeof GLOSSARY;
