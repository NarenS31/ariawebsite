# ARIA Research Website

The public research website for ARIA, a student-led research initiative studying when a math tutor should intervene and when it should stay quiet.

## Stack

- Next.js App Router
- React 19
- TypeScript
- Framer Motion
- Plus Jakarta Sans, Geist Mono and Geist Pixel
- Plain CSS

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Import this repository into Vercel.
2. Vercel will detect Next.js automatically.
3. Deploy using the default framework settings; no custom build or output-directory configuration is required.

## Design system

The 2026-12 remodel lives in `src/system.css` (tokens, fonts, dark theme, primitives) and `src/system/`.
The brand rules are in `docs/brand-foundation.md`; `/system` previews them (not linked, not indexed).
`npm run check:design` enforces the motion and type rules.

## Research data

Metric cards and per-state results live in `src/data.ts`. Update that file when evaluation numbers change.
