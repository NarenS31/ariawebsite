# ARIA brand foundation (remodel, hybrid direction)

Working notes for the 2026-12 remodel. This applies the seven logo prompts (brand foundation, luxury minimalism,
typography first, symbol with meaning, works everywhere, color psychology, final critique) to the mark ARIA
already has. Nothing here is site copy: every word on the site stays as it is unless the team approves a change.

Direction chosen: **hybrid.** Marketing pages (home, Pace, research, about, team, roadmap) move to a dark,
immersive look. `/practice` stays light, calm and fast. `/study` is frozen while the study runs, because changing
its interface mid-study would confound the data.

## 1. Brand foundation

- **Core idea:** *a tutor that knows when to stay quiet.* ARIA's research question is about restraint and timing,
  so the brand should feel patient and exact, not loud.
- **Audience:** students working alone on math, the tutors and teachers who send them, and researchers reading the paper.
- **Personality:** calm, precise, honest about limits. Confident because it shows its evidence.

## 2. Symbol with meaning

The mark is an **A whose crossbar is a gold bar.** Keep it. It already carries the story:

- The two strokes are the climb the student makes alone.
- The gold crossbar is the hint: one small support, placed at the right height, that holds the structure up
  without doing the climbing. It sits *inside* the letter rather than on top of it, which is the point of the research.
- The open, unjoined crossbar is deliberate: a hint is offered, not forced.

## 3. Final critique of the current logo (creative-director pass)

What works: the idea is simple and specific to ARIA; the gold reads well; the rounded strokes feel friendly to students.

What's weak:

1. **The ink-only mark disappears on dark backgrounds** (see the comparison sheet). A dark site needs a reversed version.
2. **The wordmark is inconsistent:** the first A is bigger and heavier (stroke 10) than R, I and A (stroke 8),
   and the letters are tracked very wide, so the nav reads "A  R  I  A" instead of one word.
3. **There is no icon system:** the same transparent SVG is used as favicon and Apple touch icon, so on a phone home
   screen it sits on a white or black tile the OS chooses.

The three changes, now drawn in `public/brand/` (the live files are not touched yet):

1. **One consistent wordmark:** equal cap height and stroke on every letter, tracking tightened (`aria-wordmark-light.svg`, `aria-wordmark-dark.svg`).
2. **Light and dark symbols:** the crossbar is slightly heavier (8 vs 7) and sits a touch lower so it holds at 16px (`aria-symbol-light.svg`, `aria-symbol-dark.svg`).
3. **An app icon:** the reversed A on a near-black rounded tile, for favicon, Apple touch icon and social cards (`aria-app-icon.svg`).

## 4. Works everywhere

| Use | Mark |
|---|---|
| Nav and footer on dark pages | `aria-wordmark-dark.svg` |
| Nav on `/practice` (light) | `aria-wordmark-light.svg` |
| Favicon, touch icon, OG image | `aria-app-icon.svg` |
| Tutor avatar in the practice room | `aria-symbol-light.svg` |
| Preloader on dark pages | `aria-symbol-dark.svg`, the crossbar drawing in as the count reaches 100 |

## 5. Color psychology

The gold stays: it is ARIA's existing equity and it means *the hint*. It should be scarce, so it keeps its meaning.

| Role | Hex | Feeling / job |
|---|---|---|
| Base (dark pages) | `#0E110F` | Near-black with a slight green warmth: quiet, focused, a night study desk rather than a cold tech black. |
| Text on dark | `#F3F1EA` | Warm paper white; softer than pure white for long reading. |
| Primary accent, the hint | `#EFB928` | ARIA gold. Warmth and help. Used only for the crossbar, primary buttons and "a hint happened". |
| Secondary, the evidence | `#4C8DF0` | Clear blue for data, charts and links: trust and precision. |
| Warning / wrong step | `#F0605A` | Soft red, only for marking a wrong step. |
| Light pages (`/practice`) | `#FFFFFF` / `#20211D` | Unchanged, so the tool stays familiar. |

Glows on dark pages: a gold radial glow and a blue one at low opacity (12–18%), plus faint film grain. No flat grey.

## 6. Typography first

- **Text:** Plus Jakarta Sans, 400–600 (chosen by the team 2026-12-16). **Labels, numbers and math metadata:** Geist Mono. **Display:** Plus Jakarta Sans 650–700, tight
  tracking (-0.02em) at large sizes. Math stays in KaTeX.
- 8-point spacing grid; 12px minimum text.

## 7. Motion (apple-design skill)

- Springs, critically damped, no bounce; press feedback on pointer-down.
- One counting preloader on the home page only, once per visit, skippable, and off under reduced motion.
- Titles blur in by word; scroll reveals happen once.
- `/practice` gets press feedback only, with no entrance animations that delay a student.

## 8. Logo rules

The visual version is `docs/brand-logo-rules.png`.

**Files** (all in `public/brand/`)

| File | Use it for |
|---|---|
| `aria-wordmark-dark.svg` | Dark backgrounds: paper letters, gold crossbar |
| `aria-wordmark-light.svg` | Light backgrounds: ink letters, gold crossbar |
| `aria-wordmark-mono-ink.svg` / `-mono-paper.svg` | Only when a single ink is all you have (stamps, one-color print) |
| `aria-symbol-dark.svg` / `-light.svg` | The A on its own: avatars, the tutor's icon, small spaces |
| `aria-symbol-mono-ink.svg` / `-mono-paper.svg` | One-color symbol |
| `aria-app-icon.svg` | Favicon, phone home-screen icon, profile pictures |
| `/og/aria-home.png`, `/og/aria-team.png` | Link previews (1200 × 630) |

**Clear space.** Leave empty space on every side at least half the height of the letters. For the symbol alone, leave a quarter of its width.

**Smallest sizes.** The wordmark is at least 72 px wide on screen and 20 mm in print. Below that, use the symbol, which works down to 24 px. Below 24 px, use the app icon, which is drawn to work as a 16 px favicon.

**Color.** The crossbar is always gold `#EFB928`, because it means the hint. Use paper letters on dark and ink letters on light. The one-color versions are the only exception.

**Don't:**
- stretch or squash the mark
- recolor the crossbar
- put paper letters on a light background
- rotate it, outline it or add shadows (the site's own 3D mark and glow are the one designed exception)
- set "ARIA" in a font and call it the logo

**Names.** Write "ARIA" in capitals. "ARIA-Pace" is the timing rule. "ARIA Research Initiative" is for first mentions and formal use.
