# How ARIA presents its research (plan, implemented 18 December 2026)

## The problem

A visitor gives a site about ten seconds. ARIA showed everyone the detail a reviewer needs: four places re-explained the same research (/pace, /research with six sub-pages, /method, /methodology), each with numbers, caveats and jargon. The main caveat ("a replay, not a classroom study; no claim about learning") appeared on nearly every page.

## The model: three layers

Research-and-product sites usually layer their research. Each audience stops where it's satisfied.

| Layer | Who | Where | What they get |
|---|---|---|---|
| 1. Product first | students, parents, admissions readers | home page | the product, plus one research line: the venue and the evidence status, linking to the research |
| 2. Project page | teachers, curious readers, reviewers skimming | **/research** | the paper's title, authors and venue; a one-line summary; Paper · Try it · API · Cite; three headline numbers; one interactive figure; the short version; **one** limits box; the product |
| 3. Technical details | researchers | /pace, /research/results, /research/limitations, /methodology, /research/background, /research/api | full results, robustness, every confidence interval, the evidence ledger, methods |

## What changed

1. **/research is now a project page.** It follows the standard academic project-page layout: title, authors, venue badge, summary, buttons, numbers, figure (the 3D threshold slider), abstract ("The short version"), one limits box, the product, then "Technical details".
   - **Wording:** all of it already existed on the site. Only the layout is new, plus two labels: "Technical details" and "ARIA-Pace results".
   - **Moved:** the heavy evidence ledger is off the overview. The same results stay on /research/results.
2. **One limits box.** The limitations list is a single shared component (`src/research/PaceLimits.tsx`), so /pace and /research always say the same thing.
3. **The Research menu** is split in two:
   - "Research": Overview, Paper, Try it, API.
   - "Technical details": ARIA-Pace results, Results, Limitations, Methodology, Background, Roadmap.

   It used to be "ARIA-Pace" plus "Go deeper", mixing levels.

## Next, if wanted

- **Approve the lighter rewrites** in `docs/lighter-paragraphs.md`. The structure now keeps most visitors on layers 1 and 2, so the rewrites matter most for the project page itself: L1 is its "short version".
- **Paper button:** once the camera-ready PDF is approved for posting, point Paper straight at the PDF.
- **Consider merging /method into /methodology.** They overlap, and /method could become part of the technical layer.
  - Done: /method is now the "How the tutor decides" section of /methodology (`/methodology#how-the-tutor-decides`). The old address redirects there.
