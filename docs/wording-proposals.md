# Wording proposals (for approval, item by item)

**Status (18 December 2026):** applied 1–7, 9, 10, 14, 15, 16. Item 8 was replaced by L1 (`lighter-paragraphs.md`). Items 11 and 12 no longer apply, because that text left with the /research redesign. Item 13 waits for the owner to confirm the 27/3 split. Item 17 was decided as option a: keep /pace, with /research as the overview.

These are proposed changes only. Nothing on the site changes until an item is approved. Reply with the numbers you accept (for example "accept 1, 3, 5–9, reject 2"). You can also edit an item's wording first.

Every proposal keeps the same facts, numbers, limits and caveats. The goal is wording a first-time reader understands, whether that's an admissions reader, a teacher or a student. Mostly that means:

- explaining or removing insider terms: *held-out*, *skill sequences*, *BKT*, *JITAI*, *non-archival*, *~/aria build pipeline*, *the 8 moments*
- saying the main caveat clearly once instead of in several near-identical ways

---

## Home page (/)

**1. Research line under the hero**
- Now: "Peer-reviewed research, accepted to CALE-AI 2027 at AAAI-27 (non-archival). See the research →"
- Proposed: "Our paper was accepted to CALE-AI 2027, a peer-reviewed workshop at AAAI-27. See the research →"
- Why: "(non-archival)" means nothing to most readers. The Paper page already explains what acceptance means, so the detail stays there.
- *Your call:* if you'd rather keep the qualifier on the home page, use "…a peer-reviewed workshop at AAAI-27 (non-archival: no formal proceedings)."

**2. Feature bullet**
- Now: "Step checks: answer key, AI check, or your own check"
- Proposed: "Each step is checked by an answer key, the AI, or you"

**3. Caption of the live ARIA-Pace scene**
- Now: "Repeated wrong first tries. Watch the tutor hold back, then step in once risk crosses the bar."
- Proposed: "The student keeps missing on the first try. Watch the tutor hold back, then step in once the risk that they're stuck crosses the line."
- Why: "risk" and "the bar" weren't explained.

**4. How it works, step 2**
- Now: "Each step you submit gets a status. After a wrong try, the tutor may hold its hint so you can keep going. If you stay stuck, or press "I'm Actually Stuck," the help steps up: first a rule cue, then a pinpoint check, then a twin example. You get questions and examples, never the answer."
- Proposed: "Each step you submit is checked and marked, for example "Equivalent / Valid Progress" or "Check Sign or Algebra." After a wrong try, the tutor may wait so you can fix it yourself. If you stay stuck, or press "I'm Actually Stuck," the help builds in stages: a reminder of the rule, then a pointer to the exact spot, then a similar worked example. You get questions and examples, never the answer."
- Why: "gets a status", "rule cue", "pinpoint check" and "twin example" are internal names. The plain versions say the same thing. The stage names can stay on /methodology#how-the-tutor-decides (formerly /method), where they're defined.

**5. Research section intro**
- Now: "The rule that decides when to hold a hint was fit on public student logs and tested by offline replay. No study with students has been run."
- Proposed: "We built the rule that decides when to hold back a hint from public records of real students' practice, then tested it by replaying those records. We haven't run a study with students yet."

## ARIA-Pace (/pace)

**6. Subtitle**
- Now: "A timing rule for a math tutor, evaluated by replaying the logs of 597 held-out students. An offline replay, not a classroom trial."
- Proposed: "A rule that decides when a math tutor should give a hint, tested on the practice logs of 597 students the model never saw while it was being built. We replayed past logs; this was not a classroom trial."

**7. Headline number labels**
- 52%
  - Now: "fewer skill sequences hinted, Quiet setting, against hinting after every wrong step"
  - Proposed: "fewer practice sequences got a hint than with a tutor that hints after every wrong step (Quiet setting)"
- 3.7%
  - Now: "missed help: 19 of 518 stuck sequences (95% CI 2.2–5.3%)"
  - Proposed: "of stuck sequences got no hint before try 10 (19 of 518; 95% CI 2.2–5.3%)"
- 597
  - Now: "held-out test students, evaluated once"
  - Proposed: "students in the locked test set, tested once"
- Why: the site defines "missed help" as "the share of stuck sequences that had a chance for help but received no hint before try 10". The proposal says that directly. "Sequence" is defined on the page as one student's work on one problem set.

**8. "The short version"**
- Now: "When a student writes a wrong step, should a tutor speak right away or wait? ARIA-Pace is a timing rule: a knowledge-tracing model estimates the chance the student is getting stuck, and the tutor gives a hint only when that risk passes a threshold set by how costly an interruption is compared with a late hint. On a locked test of 597 students, the Quiet setting hinted 52% fewer skill sequences than hinting after every wrong step, and missed help in 3.7% of stuck sequences (19 of 518). This is an offline replay of logged data, not a classroom trial. It cannot show how a student would have responded to help, and we make no claim about learning."
- Proposed: "When a student writes a wrong step, should a tutor speak right away or wait? ARIA-Pace decides. A model of what the student knows estimates the chance they're getting stuck, and the tutor gives a hint only when that chance passes a threshold. The threshold depends on how costly an unneeded interruption is compared with a late hint. On a locked test of 597 students, the Quiet setting hinted in 52% fewer practice sequences than a tutor that hints after every wrong step. 3.7% of stuck sequences (19 of 518) got no hint in time. These are replays of past logs, so they can't show how a student would have responded to help, and we make no claim about learning."
- Why: it keeps every number and both caveats, but says "replay, not classroom" once here and once in the subtitle (item 6), instead of in several near-identical ways.

**9. "The question" paragraph**
- Now: "ARIA treats hint timing as a just-in-time adaptive intervention (JITAI): at each decision point the system chooses between acting and waiting, based on the state it can observe. Help that arrives too early can cut short useful struggle. Help that arrives too late can leave a student spinning their wheels. Koedinger and Aleven (2007) called this the assistance dilemma."
- Proposed: "Help that arrives too early can cut short useful struggle. Help that arrives too late can leave a student spinning their wheels. Koedinger and Aleven (2007) called this the assistance dilemma. ARIA treats each wrong step as a decision: act now or wait, based on what the system can see so far. Researchers call this a just-in-time adaptive intervention (JITAI)."
- Why: it leads with the idea anyone gets and puts the acronym last.

**10. Robustness intro**
- Now: "These checks use validation students and BKT only. They are labeled exploratory where the source labels them so, and none of them has a locked-test number."
- Proposed: "These checks use only the validation students and the knowledge-tracing model (BKT, Bayesian Knowledge Tracing). Where the source calls a check exploratory, so do we. None of them has a number from the locked test."

## Research (/research)

**11. Intro under the heading**
- Now: "Two kinds of result exist so far: development checks on synthetic text, and an offline replay of real student logs. Neither is a learning result. Each number says which kind it is, and the limitations page says why each claim is phrased the way it is."
- Proposed: "So far we have two kinds of results: tests of the software on made-up (synthetic) text, and a replay of real students' practice logs. Neither shows that students learn more. Each number below says which kind it is, and the limitations page explains why each claim is worded the way it is."

**12. Section heading that repeats the intro**
- Now: "Two kinds of evidence. Neither is a learning result."
- Proposed: "Two kinds of evidence so far."
- Why: the sentence right above (item 11) and the "Learning results" card below already say it isn't a learning result.

**13. "20 of the 30": the problem bank card (this is the open TODO in `src/data.ts`)**
- Now: "SymPy checks every answer at export time, in the ~/aria build pipeline (re-deriving 20 of the 30 from the problem itself), and any problem that fails stops the export."
- Proposed: "SymPy checks every answer when the problem bank is exported, and any problem that fails stops the export. For 27 of the 30 it works the answer out from the problem itself. The other 3 are trig problems with a restricted domain, whose authored answers are checked by substituting them back in."
- Why: the code note in `src/data.ts` says the current "20 of the 30" is wrong for the exported problem set. Per that note, SymPy re-derives 20 expression answers and solves 7 more, so 27 of 30. The remaining 3 use authored roots verified by substitution. "~/aria build pipeline" is a path on your laptop, which readers can't see.
- *Please confirm the 27/3 split is right before approving. It comes from that code note, and I haven't re-run the export.*

## About (/about)

**14. "Tool" card**
- Now: "The free /practice tutor and the room links tutors can share. Each step is checked by an answer key, an AI verdict, or the student's own check, and the timing rule runs on its Quiet setting, one of three cost settings (Quiet, Balanced and Supportive). The October 2026 summit demo checked steps with SymPy instead."
- Proposed: "The free /practice tutor, plus room links tutors can share with students. Each step is checked by an answer key, the AI, or the student. The timing rule runs on its Quiet setting (the other two are Balanced and Supportive). The October 2026 summit demo checked steps with SymPy instead."

**15. Teachers card**
- Now: "Try the 8 moments and help plan a reviewed classroom pilot."
- Proposed: "Try the 8-moment teacher activity, and help plan a reviewed classroom pilot."
- Why: "the 8 moments" isn't explained anywhere on the page.

## Updates (/updates)

**16. New entry, dated 18 December 2026**
- Title: "Light mode, shorter pages and a faster site"
- Text: "A light/dark switch on every page; long pages folded into sections you can open; link previews for every page; and faster loading on phones. /practice and /tutor got a cleaner look."

## A structural question (not wording)

**17. Should /pace fold into the research pages?**
/pace and /research both present ARIA-Pace's results, and the header links to both. Two options:
- **a. Keep both, with different jobs.** /pace is the one-page project overview, the page to share. /research is the detailed section. They stay as they are, with each linking clearly to the other.
- **b. Merge.** /pace becomes /research, and the old /pace address forwards to /research so existing links still work. The content moves into the research sub-pages.

My suggestion is **a**. It's less disruptive, the header and footer already link to /pace, and the show-more sections fixed most of its length.
