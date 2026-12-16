# Remodel check-up (phase 5, 2026-12-16)

Run on a local production build (`npm run build && npm start`) of branch `remodel/hybrid-foundation`.

| Check | Pages | Result |
|---|---|---|
| axe-core, WCAG 2.0/2.1 A and AA | home, pace, research, about, team, roadmap, method, methodology, practice, tutor, join, collaborate, privacy, activity, students, participate, researchers | 0 violations (after the fixes below) |
| Horizontal overflow at 375px | same 17 pages | none |
| Reduced motion | home | no preloader, headline fully visible, Pace scene drawn complete and static |
| JavaScript off | home | no preloader, headline visible, all content readable |
| Keyboard | home | skip link first; every stop shows a focus ring (gold on dark pages) |
| Tests | `npm test` | parity, answers, keys, audit, practice, design all pass |

Fixed in this pass:

- Pace scene: steps not yet played were faded text (contrast); they now show an outline only. It restarts on step 1, so it is never empty.
- Research: the audit figure's caption was light text on its white panel; the sandbox table now scrolls inside itself on phones; the open-question labels use the readable link blue.
- Nav, menu, footer and hero links: gold focus ring on dark (the old blue ring was faint on near-black).
- Phone menu numbers: gold mono instead of an off-palette red. Phone header: near-solid, so text does not show through.

Known and left for later:

- About 150 KB of CSS (uncompressed) still loads on every page, most of it from the four older stylesheets. Folding them into `src/system.css` would cut it, but it touches every page, so it should be its own change.
- About 710 KB of JavaScript (uncompressed) on the home page; this predates the remodel (Framer Motion, KaTeX and the sandbox code).
- `/study` was not changed, on purpose, while the study runs.
