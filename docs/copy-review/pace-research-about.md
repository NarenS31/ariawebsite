# Humanizer review: about, Pace and research

Review only; the site is unchanged. I read every visible sentence on /about (≈600 words), /pace (≈1,300) and /research (≈2,200) against the humanizer rules. Numbers, citations, hedges and limitations are kept exactly unless an item says otherwise.

**Status (2026-12-16):** style edits 1–14 accepted and applied. Accuracy flags A1–A3 fixed 2026-12-17: A1 and A3 as suggested; A2 explained on the card (4,217 in the public dataset, 4,163 in the splits, per docs/website-copy-sources.md and src/v2/paceData.ts).

**Verdict:** these pages are careful and mostly plain. The main style problems are label-colon fragments ("Summit demo (October 2026): SymPy."), long sentences joined by semicolons and parentheses, and file paths inside running text. Reading them side by side also turned up **3 accuracy flags**, where research and Pace disagree. Those matter more than style, so they come first.

Mark each item ✅ accept or ❌ reject. A ❓ item needs the team to say which version is right before anything changes.

---

## Accuracy flags (fix these first)

### A1. Research card says "students" where Pace says "sequences" ❓
- **Research, "52% Fewer interruptions" card:** "…ARIA-Pace intervened 52% less often than helping after every wrong step, and missed 3.7% of students who went on to get stuck (95% CI 2.2–5.3)."
- **Pace:** "the Quiet setting hinted 52% fewer skill sequences than hinting after every wrong step, and missed help in 3.7% of stuck sequences (19 of 518)."
- **Issue:** 3.7% is a share of stuck *sequences* (19 of 518), not of *students*. "Intervened 52% less often" is also looser than "hinted 52% fewer skill sequences".
- **Suggested:** "Under the quiet cost setting and the 3-correct-in-a-row mastery definition, ARIA-Pace hinted 52% fewer skill sequences than helping after every wrong step, and missed help in 3.7% of stuck sequences (19 of 518; 95% CI 2.2–5.3%)."
- [ ] ✅ [ ] ❌

### A2. Two different student counts ❓
- **Research:** "4,163: Students whose logs trained and tested the model."
- **Pace:** "346,860 rows from 4,217 students."
- **Issue:** Both may be right: 4,217 in the raw file, and 4,163 left after rows with no skill tag were dropped. But neither page says so, and a reviewer comparing the two will notice. **Team to confirm** where 4,163 comes from. Then either add "after dropping untagged rows" to the research card, or make the numbers match.
- [ ] confirmed: ______

### A3. "Pre-registered" vs "not an external registry" ❓
- **Research, limitations:** "Response time was tested and did not clear the pre-registered bar."
- **Pace, protocol:** "This is a repository commit history, not an external registry."
- **Issue:** "Pre-registered" usually means an external registry such as OSF, which Pace says this isn't.
- **Suggested:** "Response time was tested and did not clear the bar set in the specification before testing."
- [ ] ✅ [ ] ❌

---

## About

### 1. "Tool" card: label-colon fragment
- **Now:** …the timing rule runs on its Quiet setting (Quiet, Balanced and Supportive are its three cost settings). Summit demo (October 2026): that build checked steps with SymPy.
- **Suggested:** …the timing rule runs on its Quiet setting, one of three cost settings (Quiet, Balanced and Supportive). The October 2026 summit demo checked steps with SymPy instead.
- **Why:** "Summit demo (October 2026):" reads like a note-to-self. One full sentence says the same thing.
- [ ] ✅ [ ] ❌

### 2. Scope intro: three clipped sentences
- **Now:** Four reasons, all specific to mathematics. They explain a scope choice. They do not promise an outcome.
- **Suggested:** Four reasons, all specific to mathematics. They explain why we chose math; they don't promise any outcome.
- **Why:** This is a staged run of fragments (§2). Two sentences carry the same two points.
- [ ] ✅ [ ] ❌

### 3. Reason 01: one sentence holds a parenthesis and two semicolons
- **Now:** In the /practice tutor, a step on one of ARIA’s own 30 problems is checked against an answer key (its reference answers were checked with SymPy at export time, in the ~/aria build pipeline, not live); a step on a pasted problem is judged by the AI tutor, which can be wrong, or by the student when the AI cannot tell.
- **Suggested:** In the /practice tutor, a step on one of ARIA’s own 30 problems is checked against an answer key. Those reference answers were checked with SymPy when the problem bank was exported, not live. A step on a pasted problem is judged by the AI tutor, which can be wrong, or by the student when the AI cannot tell.
- **Why:** Three facts get three sentences. "~/aria build pipeline" is an internal path a reader can't use; the research page keeps the full detail.
- [ ] ✅ [ ] ❌

### 4. Scope closer: argues with an objection nobody raised
- **Now:** This is a scope choice, not a hidden limitation. ARIA is not a general homework assistant, and we make no claims about subjects we have not studied.
- **Suggested:** ARIA is not a general homework assistant, and we make no claims about subjects we have not studied.
- **Why:** The first sentence answers a charge no one made (§5). The second sentence already says what matters.
- [ ] ✅ [ ] ❌

*Left alone:* the mission, Origin ("That motivates the study; it is not evidence for it." is an honest, useful line), the gap, the research question, reasons 02–04, the roadmap, and the get-involved cards.

---

## Pace

### 5. Section 2: awkward cost phrase
- **Now:** Each unnecessary interruption has a cost, each opportunity of delayed help has a cost, and the three settings are three ratios of those costs.
- **Suggested:** An unnecessary interruption has a cost, so does a hint that comes too late, and the three settings are three ratios between those two costs.
- **Why:** "Each opportunity of delayed help" is hard to parse. Same meaning.
- [ ] ✅ [ ] ❌

### 6. Model step 2: label fragments
- **Now:** Right or wrong. A right step gets no reply. Summit demo (October 2026): SymPy. /practice: answer key, AI verdict, or the student’s own check.
- **Suggested:** Right or wrong; a right step gets no reply. The October 2026 summit demo checked with SymPy; /practice uses an answer key, an AI verdict, or the student’s own check.
- [ ] ✅ [ ] ❌

### 7. Model paragraph: file paths inside the sentence
- **Now:** …did not beat BKT at predicting stuck sequences, in single-skill or multi-skill versions (single-skill: aria_pace/results/dkt_val.json:28 and aria_pace/results/sakt_val.json:17; multi-skill: aria_pace/RESULTS_v3.md:8), so BKT stayed.
- **Suggested:** …did not beat BKT at predicting stuck sequences, in single-skill or multi-skill versions, so BKT stayed. *(Then, as a small "Source:" line under the paragraph, the same style the figures use:)* Source: aria_pace/results/dkt_val.json:28, aria_pace/results/sakt_val.json:17, aria_pace/RESULTS_v3.md:8
- **Why:** This keeps every reference and moves it out of the sentence, matching how the page already cites figures.
- [ ] ✅ [ ] ❌

### 8. Results: unexplained acronym
- **Now:** ARIA-Pace is not distinguishable in cost from PFA.
- **Suggested:** ARIA-Pace is not distinguishable in cost from Performance Factors Analysis (PFA), another knowledge-tracing model.
- **Why:** PFA appears here with no definition.
- [ ] ✅ [ ] ❌

*Left alone:* the hero, the summary, data, the "stuck" label, the protocol, the measures box, both figure captions, robustness, limitations and reproducibility. Phrases like "They are cost settings, not types of student." are real corrections, not stock contrasts.

---

## Research

### 9. Product box: two ideas joined by a semicolon
- **Now:** …and gets hints in stages instead of the answer; tutors can share a room link from /tutor.
- **Suggested:** …and gets hints in stages instead of the answer. Tutors can share a room link from /tutor.
- [ ] ✅ [ ] ❌

### 10. Button label, for consistency with home
- **Now:** Paste a Problem & Practice →
- **Suggested:** Paste a problem and practice →
- [ ] ✅ [ ] ❌

### 11. "Results to date" heading repeats the page intro
- **Now (h2):** Two kinds of evidence. Neither is a learning result.
- **Intro just above already says:** "Two kinds of result exist so far… Neither is a learning result."
- **Suggested (h2):** What we have measured so far.
- **Why:** The same sentence twice in one screen (§24). Optional; the repetition is harmless if you prefer it.
- [ ] ✅ [ ] ❌

### 12. Classifier paragraph: parenthesis in the middle of a long sentence
- **Now:** …not by this classifier; its flags (they needed an explicit feeling word) could add an affect-based reply or prompt a reply to a words-only message, but never override correctness.
- **Suggested:** …not by this classifier. Its flags, which needed an explicit feeling word, could add an affect-based reply or prompt a reply to a words-only message, but never override correctness.
- *(The same parenthesis appears again in the first limitation; I suggest the same fix there.)*
- [ ] ✅ [ ] ❌

### 13. Evidence gates: two items labelled, two not
- **Now:** "01 Done: …", "02 Pending: …", "03 Validate…", "04 Run…"
- **Suggested:** "03 Next: Validate…", "04 Later: Run…"
- [ ] ✅ [ ] ❌

### 14. Limitation heading: "math logs, not calculus" reads as a contradiction
- **Now:** The timing model was fitted on math logs, not calculus.
- **Suggested:** The timing model was fitted on general math logs, not on calculus.
- **Why:** Calculus is math; the point is that the logs weren't calculus.
- [ ] ✅ [ ] ❌

*Left alone:* the page intro, the paper block, the classroom-evidence card, the other limitations, the sandbox text, the API block, the open questions, and the background and related-work cards. These already name their sources and say what ARIA does not test.
