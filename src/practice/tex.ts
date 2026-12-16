// Typed math (x^2, sqrt(x), (a+b)/(c), <=) to LaTeX, and a splitter that finds the math runs inside a sentence. Pure: no KaTeX import here.

function close(s: string, open: number): number {
  let d = 0;
  for (let i = open; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")" && --d === 0) return i; }
  return -1;
}

const FUNCS = /\b(sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|ln|log|exp|lim)\b/g;
const ATOM = String.raw`(?:\([^()]*\)|\d+(?:\.\d+)?|[A-Za-z](?:\^\{[^}]*\})?)`;
const FRAC = new RegExp(`(${ATOM})/(${ATOM})`, "g");

export function toTex(src: string): string {
  let s = src.replace(/<=/g, " \\le ").replace(/>=/g, " \\ge ").replace(/!=/g, " \\ne ").replace(/\+-/g, " \\pm ").replace(/\u2264/g, " \\le ").replace(/\u2265/g, " \\ge ");
  for (let i = s.search(/sqrt\(/i); i >= 0; i = s.search(/sqrt\(/i)) {                       // sqrt( ... ) -> \sqrt{ ... }
    const o = i + 4, c = close(s, o);
    if (c < 0) { s = s.slice(0, i) + "\\sqrt{" + s.slice(o + 1) + "}"; break; }
    s = s.slice(0, i) + "\\sqrt{" + s.slice(o + 1, c) + "}" + s.slice(c + 1);
  }
  for (let i = s.indexOf("^("); i >= 0; i = s.indexOf("^(")) {                                // ^( ... ) -> ^{ ... }
    const c = close(s, i + 1);
    if (c < 0) break;
    s = s.slice(0, i) + "^{" + s.slice(i + 2, c) + "}" + s.slice(c + 1);
  }
  s = s.replace(/\^(?!\{)(-?[A-Za-z0-9.]+)/g, "^{$1}");
  s = s.replace(/\bd\/d([a-z])\b/g, "\\frac{d}{d$1}");
  s = s.replace(FRAC, (m, a: string, b: string) => {                                         // 1/2 and (x+1)/(x-1) are fractions; m/s is left alone
    const num = (x: string) => /^\(|^\d/.test(x);
    if (!num(a) && !num(b)) return m;
    const strip = (x: string) => (x.startsWith("(") ? x.slice(1, -1) : x);
    return `\\frac{${strip(a)}}{${strip(b)}}`;
  });
  return s.replace(/\*/g, " \\cdot ").replace(FUNCS, "\\$1").replace(/\bpi\b/g, "\\pi").replace(/\b(?:infinity|inf)\b/g, "\\infty").replace(/%/g, "\\%").replace(/&/g, "\\&").replace(/#/g, "\\#");
}

export type Part = { math: boolean; text: string };
const STRONG = /^[\w.()^*/+\-=<>|√π²³≤≥≠±∫[\]{}]+$/;
const SIGNAL = /[\d^=*/+<>≤≥≠±√π∫]/;
type Kind = "space" | "strong" | "weak" | "text";
type Tok = { raw: string; core: string; trail: string; kind: Kind };

function classify(raw: string): Tok {
  if (/^\s*$/.test(raw)) return { raw, core: raw, trail: "", kind: "space" };
  const m = /^(.*?)([.,;:?!]*)$/.exec(raw)!;
  const core = m[1], trail = m[2];
  const plain: Tok = { raw, core: raw, trail: "", kind: "text" };
  if (!core || /^[A-Za-z]{2,}$/.test(core) || /^[A-Za-z]+(?:-[A-Za-z]+)+$/.test(core) || !STRONG.test(core)) return plain;
  if (SIGNAL.test(core) || /\w\(/.test(core)) return { raw, core, trail, kind: "strong" };
  // A lone letter or minus, optionally wrapped in brackets ("(x", "y)"), is weak: math only when it sits beside math.
  return /^\(*(?:[A-Za-z]|-)\)*$/.test(core) ? { raw, core, trail, kind: "weak" } : plain;
}

/** Splits a sentence into text and math runs: "Solve for x: 3(x - 4) = 2x + 5" gives text, then one run. `$...$` is taken as LaTeX as given. */
export function richParts(text: string): Part[] {
  if (text.includes("$")) {
    return text.split(/(\$[^$]+\$)/).filter(Boolean).map((p) => (p.startsWith("$") && p.endsWith("$") && p.length > 2 ? { math: true, text: p.slice(1, -1) } : { math: false, text: p }));
  }
  const toks = text.split(/(\s+)/).filter((x) => x !== "").map(classify);
  toks.forEach((t, i) => { if (/^\d+$/.test(t.core) && t.kind === "strong" && i >= 2 && /^(?:step|line|term)$/i.test(toks[i - 2].raw)) { t.kind = "text"; t.trail = ""; t.core = t.raw; } });
  const word = toks.map((_, i) => i).filter((i) => toks[i].kind !== "space");
  // A lone letter beside math (the x in "x + 2") joins it, but never across punctuation. Repeat until nothing changes, so a chain of
  // weak tokens joins too: in "(x - 3)^2" the "-" joins "3)^2" first, then "(x" joins the "-". Left as prose, "(x" made KaTeX read
  // the "+" in "(x + 3)^2" as a sign and render "(x +3)²".
  for (let changed = true; changed; ) {
    changed = false;
    for (const dir of [1, -1]) {
      const seq = dir > 0 ? word : [...word].reverse();
      seq.forEach((i, k) => {
        const nb = seq[k + 1];
        if (toks[i].kind !== "weak" || nb === undefined || toks[nb].kind !== "strong") return;
        const left = dir > 0 ? i : nb;
        if (toks[left].trail === "") { toks[i].kind = "strong"; changed = true; }
      });
    }
  }
  for (const t of toks) if (t.kind === "weak") { t.kind = "text"; t.trail = ""; }    // still alone: it was a word ("A ball"), not math
  const parts: Part[] = [];
  const push = (math: boolean, t: string) => { if (!t) return; const l = parts[parts.length - 1]; if (l && l.math === math) l.text += t; else parts.push({ math, text: t }); };
  let space = "", joinable = false;     // joinable: the previous token was math with no trailing punctuation
  for (const t of toks) {
    if (t.kind === "space") { space += t.raw; continue; }
    if (t.kind === "strong") {
      if (joinable && !space.includes("\n")) push(true, space + t.core); else { push(false, space); push(true, t.core); }
      space = ""; joinable = t.trail === ""; push(false, t.trail);
    } else { push(false, space + t.raw); space = ""; joinable = false; }
  }
  push(false, space);
  return parts;
}
