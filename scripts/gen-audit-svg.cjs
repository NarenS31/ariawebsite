// Generates public/audit-results.svg (desktop) and public/audit-results-narrow.svg (phones): node scripts/gen-audit-svg.cjs
// The text is the same in both; only wrapping, sizes and geometry differ. Keep every text line under the width (check in a browser).
const fs = require('fs');
const OUT = require('path').join(__dirname, '../public/');
const FONT = 'system-ui,Helvetica,Arial,sans-serif';
const head = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">Baseline versus ARIA-Pace quiet gate on simulated multi-step transcripts</title>
<desc id="d">Hints: baseline 2852, ARIA-Pace 2399 (15.9% fewer). Estimated tokens: baseline 640276, ARIA-Pace 538787 (15.9% fewer). Simulated students; no classroom efficacy claims.</desc>
<rect width="${w}" height="${h}" fill="#fff"/>
`;
// A line starting with "|" begins a new note: it gets a little extra space above it.
const lines = (x, y, size, lh, arr, attrs = '') =>
  `<text x="${x}" y="${y}" font-size="${size}"${attrs}>` + arr.map((s, i) => `<tspan x="${x}"${i ? ` dy="${s.startsWith('|') ? lh + 8 : lh}"` : ''}>${s.replace(/^\|/, '')}</tspan>`).join('') + `</text>\n`;
const R = 2399 / 2852, RT = 538787 / 640276;
function group(cx, base, maxH, bw, gap, vals, caption, capSize, valSize, labSize) {
  const x1 = cx - gap / 2 - bw, x2 = cx + gap / 2;
  const h1 = maxH, h2 = +(maxH * vals[2]).toFixed(1);
  const f = (n) => n.toFixed(1);
  return `<line x1="${x1 - 10}" y1="${base}" x2="${x2 + bw + 10}" y2="${base}" stroke="#d9d5c6"/>
<rect x="${x1}" y="${f(base - h1)}" width="${bw}" height="${f(h1)}" fill="#9a9a90"/>
<text x="${x1 + bw / 2}" y="${f(base - h1 - 8)}" font-size="${valSize}" font-weight="700" text-anchor="middle" fill="#20211d">${vals[0]}</text>
<text x="${x1 + bw / 2}" y="${base + labSize + 6}" font-size="${labSize}" text-anchor="middle" fill="#20211d">Baseline</text>
<rect x="${x2}" y="${f(base - h2)}" width="${bw}" height="${f(h2)}" fill="#efb928"/>
<text x="${x2 + bw / 2}" y="${f(base - h2 - 8)}" font-size="${valSize}" font-weight="700" text-anchor="middle" fill="#20211d">${vals[1]}</text>
<text x="${x2 + bw / 2}" y="${base + labSize + 6}" font-size="${labSize}" text-anchor="middle" fill="#20211d">ARIA-Pace</text>
<text x="${cx}" y="${base + labSize + 6 + capSize + 12}" font-size="${capSize}" font-weight="700" text-anchor="middle" fill="#20211d">${caption}</text>
`;
}

// ---- wide: same layout as before; footnotes go from 11px to 13px and wrap onto more lines.
{
  const notes = [
    'Simulated multi-step replay: 300 students x 10 problems from 20 of the 30-problem bank (seed 20261203).',
    'Not real students. No classroom efficacy claims.',
    'Counted per sequence as in the validation replay: 18.5% fewer. Missed help: 0.8% of wheel-spinning sequences.',
    'Validation reference (ASSISTments 2009-10 logs, pooled quiet profile): 43.9% fewer hints, 3.4% missed help.',
    'Different counting and students.',
    'Tokens are an estimate (characters / 4 plus fixed prompt and reply sizes). Hints are assumed not to change outcomes.',
    'Students come from BKT-style generators, the same family as the policy, so this checks interruption volume, not learning.',
  ];
  const lh = 18, y0 = 420, H = y0 + lh * (notes.length - 1) + 24;
  let s = head(900, H);
  s += `<text x="70" y="34" font-size="20" font-weight="700" fill="#20211d">Baseline vs ARIA-Pace (quiet) on 300 simulated student transcripts</text>
<text x="70" y="58" font-size="14" fill="#4a4b44">Same students, same answers; fewer tutor interruptions with the frozen gate</text>
`;
  s += group(155, 330, 220, 75, 20, ['2,852', '2,399', R], 'Hints triggered: 15.9% fewer', 15, 15, 14);
  s += group(555, 330, 220, 75, 20, ['640,276', '538,787', RT], 'Estimated tutor tokens: 15.9% fewer', 15, 15, 14);
  s += lines(70, y0, 13, lh, notes, ' fill="#4a4b44"');
  fs.writeFileSync(OUT + 'audit-results.svg', s + '</svg>\n');
}

// ---- narrow (phones): 300 units wide, drawn about 1:1; the two bar groups stack; nothing under 13.5 units.
{
  const W = 300, L = 12;
  let y = 0, s = '';
  s += lines(L, 26, 17, 22, ['Baseline vs ARIA-Pace (quiet)', 'on 300 simulated student', 'transcripts'], ' font-weight="700" fill="#20211d"');
  s += lines(L, 100, 14, 19, ['Same students, same answers; fewer', 'tutor interruptions with the frozen gate'], ' fill="#4a4b44"');
  s += group(W / 2, 300, 140, 84, 28, ['2,852', '2,399', R], 'Hints triggered: 15.9% fewer', 15, 15, 14);
  s += group(W / 2, 545, 140, 84, 28, ['640,276', '538,787', RT], 'Estimated tutor tokens: 15.9% fewer', 15, 15, 14);
  const notes = [
    'Simulated multi-step replay: 300 students',
    'x 10 problems from',
    '20 of the 30-problem bank',
    '(seed 20261203). Not real students.',
    'No classroom efficacy claims.',
    '|Counted per sequence as in the validation',
    'replay: 18.5% fewer. Missed help: 0.8% of',
    'wheel-spinning sequences.',
    '|Validation reference (ASSISTments 2009-10',
    'logs, pooled quiet profile): 43.9% fewer',
    'hints, 3.4% missed help. Different counting',
    'and students.',
    '|Tokens are an estimate (characters / 4 plus',
    'fixed prompt and reply sizes). Hints are',
    'assumed not to change outcomes.',
    '|Students come from BKT-style generators,',
    'the same family as the policy, so this',
    'checks interruption volume, not learning.',
  ];
  const lh = 19, y0 = 640, H = y0 + lh * (notes.length - 1) + 4 * 8 + 18;
  s += lines(L, y0, 13.5, lh, notes, ' fill="#4a4b44"');
  fs.writeFileSync(OUT + 'audit-results-narrow.svg', head(W, H) + s + '</svg>\n');
}
