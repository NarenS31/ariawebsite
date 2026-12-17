# apple-design audit (2026-12-17)

The whole site was checked against the apple-design skill: response, interruptibility, springs, spatial consistency, materials, reduced motion, accessibility and typography. Each item below was fixed and checked in a browser.

| # | Severity | Finding | Fix |
|---|---|---|---|
| H1 | High | Older buttons (`.btn`, `.btn2`, `.start__btn`, nav and menu buttons, the method page's tabs) had press feedback switched off. | Every button scales to 0.97 on pointer-down within 100 ms. No transform under reduced motion. |
| H2 | High | The phone menu appeared instantly but slid away on close, and wasn't tied to its button. | It grows out of the Menu button and leaves the same way, with a critically damped spring (no bounce). Opacity only under reduced motion. The method page's tab panel gets a matching enter. |
| H3 | High | The hero tilt used a 600 ms CSS transition on every pointer move, so it lagged behind the hand. | Tilt now follows the pointer every frame from its current angle, critically damped (≈0.35 s to settle, no overshoot, can be redirected mid-move). |
| M1 | Medium | No support for "reduce transparency" or "increase contrast". | Reduce transparency makes the header, glass cards and panels solid, with no blur or grain. Increase contrast makes the header solid, edges firmer and secondary text full strength, and removes the glows. |
| M2 | Medium | The page transition waited 80 ms, then ran 560 ms. | No wait. Old page 180 ms, new page 340 ms. |
| M3 | Medium | A hard 1 px divider under the header on dark pages. | Replaced with a soft 18 px fade where content scrolls under the header. |
| M4 | Medium | The 3D mark bobbed slowly forever (≈0.13 Hz). | The idle bob is removed; the mark moves only in answer to the pointer. |
| M5 | Medium | The Pace scene looped forever while on screen. | It plays twice, then holds the finished scene. |
| L1 | Low | Letter-by-letter headings could take over a second on long headings. | The per-letter delay is capped, so every heading finishes its stagger within 0.5 s. |
| L2 | Low | The odometer rolled for 1.4 s plus 90 ms per digit. | 1.0 s plus 60 ms per digit. |
| L3 | Low | The footer group headings had no press feedback. | Added to the shared press rule (H1). |

Already in line, so unchanged: buttons respond on pointer-down (`.sys-btn`, `/practice`); motion uses transform and opacity only; there's no bounce anywhere (enforced by `npm run check:design`); type tracking is set per size; the 12 px minimum; every animated piece has a reduced-motion version; and the header is a translucent layer with content scrolling under it.
