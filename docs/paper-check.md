# Site vs. paper check (CALE-AI 2027 submission)

I compared every number and claim about ARIA-Pace on /pace, /research (all sub-pages) and /methodology with the paper "Evaluating Hint Timing from Logs: A Risk-Based Policy and the Limits of Replay". I used the anonymous review copy. It is not published on the site, because its footnote says sharing it is prohibited.

**Status (18 December 2026):** item 1 is resolved (the owner confirmed 50.7% is final, and the site now says 50.7% [49.0, 52.2] everywhere). Items 2–5 are added to /pace with the wording below.

**Summary.** The core numbers match the paper. One cross-validated figure disagrees. The site also leaves out four findings the paper reports as limits, and one of them qualifies a comparison the site makes. Nothing on the site contradicts the paper's conclusions, but the site sounds a little more favourable than the paper does.

## Matches (no action)

| Claim | Site | Paper |
|---|---|---|
| Quiet gives fewer first hints than always-help | 52% (2.54 → 1.22 per student) | 52% (2.54 → 1.22) |
| Quiet missed help, locked test | 3.7% [2.2, 5.3], 19 of 518 | 3.7% [2.2, 5.3], 19 of 518 |
| Balanced / Supportive | 15% and 3% fewer; 0.2% and 0% missed | same |
| Thresholds (τ) | 0.57 / 0.19 / 0.09; weights 3:1, 1:1, 1:3 | same |
| Baselines on the test | two-in-a-row 1.28 / 25.9%; three-in-a-row 0.70 / 56.6%; random 1.22 / 33.2%; PFA 1.44 / 2.1%; logistic 1.30 / 2.9% | same |
| Splits | 2,498 / 833 / 832 students | same |
| Test set | 597 students, 3,468 sequences, 570 stuck, 518 with a decision point | same |
| Stuck definition | no 3 correct in a row within 10 tries | same |
| Missed help definition | stuck sequences that had a chance for help but got no hint before try 10 | same |
| CV missed help | 6.2% | 6.2% |
| Other mastery definitions | saving 7.1% to 41.6% | "between 7% and 42%" |
| Model choice | BKT kept; DKT and SAKT did not beat it | same |

## One number to resolve

1. **Cross-validated hint saving under the main definition.** The site says **50.1% [48.5, 51.6]**, on /pace (Robustness), /methodology and the research summary. The paper says **50.7% [49.0, 52.2]**.
   They may come from different analysis runs (the site cites RESULTS_v4 amendment A7). **Please confirm which is final.** If it's the paper's, the site's figure should change in the four places it appears: `src/v2/paceData.ts`, `src/AriaExperience.tsx`, `app/methodology/page.tsx` and the /pace Figure 3 data.

## Findings in the paper that the site doesn't mention

These are the paper's own limits. Adding them would make the site match the paper's tone. Proposed text is below for approval; none of it is on the site yet.

2. **Most of the advantage over the two-errors rule comes from late hints.** This is the most important one. On /pace, the Figure 1 caption says "A tuned two-wrong-in-a-row rule uses about as many hints as Quiet but misses far more stuck sequences."
   - Paper: once a student can no longer master the skill by try 10 (an error at try 8 or 9), every threshold gives a hint. Counting only hints given while mastery was still possible, Quiet's advantage over the two-errors rule shrinks from about 21 to about 6 percentage points (cross-validated, −5.7 [−7.7, −3.7]).
   - Proposed addition to the Figure 1 caption: "Much of that gap comes from late hints: once a student can no longer master the skill by try 10, every setting gives a hint. Counting only hints given while mastery was still possible, Quiet's advantage over the two-wrong rule shrinks from about 21 to about 6 percentage points (cross-validated)."

3. **Simpler risk models missed less help.** The site's Table 4 shows PFA (2.1%) and logistic (2.9%) missing less help than BKT (3.7%) on the test, but at different hint rates, and nothing says so.
   - Paper: with hints matched to BKT's rate, the logistic model missed less help than BKT (4.7% vs 6.2%), and PFA was about the same.
   - Proposed note under Table 4: "At the same hint rate (cross-validated), the simpler logistic model missed less help than BKT (4.7% vs 6.2%); PFA was about the same. BKT was kept under the pre-registered rule, which compared it only with DKT and SAKT."

4. **Whether withholding hints helps depends on an assumption the logs can't test.**
   - Paper: in a simulation over 100 assumption settings, Quiet beat always-help only when the assumed chance of a student giving up after an unaided error was below about 9%.
   - Proposed addition to "What this does not show": "In a simulation, holding back hints only paid off if students rarely give up after an error without help (below about a 9% chance). The logs can't tell us which is true; that needs the planned trial."

5. **Results vary a lot by skill.**
   - Paper: across the 23 skills with 30 or more stuck sequences, Quiet's hint reduction ranged from 0% to 72%, and its missed help from 0% to 26%. The skills with the biggest reductions also had the most missed help.
   - Proposed addition to Robustness: "The saving is uneven across skills: from 0% to 72% fewer hints, with missed help from 0% to 26% (23 skills with 30 or more stuck sequences). The skills that saved the most hints also missed the most help."

## Smaller wording points

6. **The baseline description.** The site says "hinting after every wrong step". The paper's always-help gives a hint at the first eligible wrong answer (tries 3–9), and only the first hint in each sequence is counted. The two match in what is measured, and the site already says "Hints are considered at tries 3 to 9, at most one counted per sequence." No change is needed, but the headline label could say "a tutor that hints at the first wrong try (from try 3)" for precision.

7. **What the paper also covers that the site could link to.** The site doesn't describe the planned micro-randomized trial (about 750 students × 10 sessions, or 1,500 × 5, for 80% power) or the decision to run a step-level pilot first. This is optional, but it would answer "what's next" for teachers.
