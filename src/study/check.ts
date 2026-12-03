// Client-side answer checking. No CAS: a small expression parser plus numeric equivalence at fixed sample points.
// Reference answers and roots are exported from the SymPy-verified bank (scripts/export_pace_assets.py).
export type Problem = {
  id: string;
  topic: string;
  level: string;
  kind: "expr" | "solve";
  prompt: string;
  featured: boolean;
  hints: string[];
  fixtures: { correct: string; unsimplified: string; wrong: string };
  ref?: string;
  modConst?: boolean;
  roots?: number[];
};
export type Verdict = "correct" | "partial" | "wrong" | "unparsed";

type Node =
  | { t: "num"; v: number }
  | { t: "var" }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node }
  | { t: "fn"; f: string; a: Node };

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log, sqrt: Math.sqrt, exp: Math.exp,
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E, C: 0 };

function tokenize(src: string): string[] {
  const s = src
    .replace(/\$/g, "").replace(/\\left|\\right/g, "").replace(/−|–/g, "-").replace(/×|·/g, "*").replace(/÷/g, "/").replace(/π/g, "pi")
    .replace(/\*\*/g, "^").replace(/\[/g, "(").replace(/\]/g, ")").replace(/√/g, "sqrt");
  const out: string[] = [];
  const re = /\s*(\d+\.?\d*|\.\d+|[A-Za-z]+|[-+*/^()])/gy;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(s)) !== null) {
    out.push(m[1]);
    last = re.lastIndex;
  }
  if (s.slice(last).trim() !== "") throw new Error("unparsed text");
  return out;
}

/** Splits letter runs such as "xcos" or "2xsin" only when needed: known words stay whole, other runs become single letters. */
function splitWords(tokens: string[]): string[] {
  const words = [...Object.keys(FUNCS), "pi"];
  const out: string[] = [];
  for (const tk of tokens) {
    if (!/^[A-Za-z]+$/.test(tk)) { out.push(tk); continue; }
    let rest = tk;
    while (rest) {
      const w = words.find((k) => rest.startsWith(k));
      if (w) { out.push(w); rest = rest.slice(w.length); }
      else { out.push(rest[0]); rest = rest.slice(1); }
    }
  }
  return out;
}

function parse(src: string): Node {
  const toks = splitWords(tokenize(src));
  let i = 0;
  const peek = () => toks[i];
  const isAtomStart = (t: string | undefined) => t !== undefined && (/^[\d.]/.test(t) || /^[A-Za-z]/.test(t) || t === "(");
  function expr(): Node {
    let a = term();
    while (peek() === "+" || peek() === "-") {
      const op = toks[i++] as "+" | "-";
      a = { t: "bin", op, a, b: term() };
    }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      const p = peek();
      if (p === "*" || p === "/") { i++; a = { t: "bin", op: p, a, b: unary() }; }
      else if (isAtomStart(p)) a = { t: "bin", op: "*", a, b: power() }; // implicit multiplication
      else return a;
    }
  }
  function unary(): Node {
    if (peek() === "-") { i++; return { t: "neg", a: unary() }; }
    if (peek() === "+") { i++; return unary(); }
    return power();
  }
  function power(): Node {
    const base = atom();
    if (peek() === "^") {
      i++;
      const exp: Node = peek() === "-" ? (i++, { t: "neg", a: power() }) : power();
      return { t: "bin", op: "^", a: base, b: exp };
    }
    return base;
  }
  function atom(): Node {
    const t = toks[i++];
    if (t === undefined) throw new Error("unexpected end");
    if (t === "(") { const n = expr(); if (toks[i++] !== ")") throw new Error("missing )"); return n; }
    if (/^[\d.]/.test(t)) return { t: "num", v: parseFloat(t) };
    if (t in FUNCS) {
      if (peek() === "(") return { t: "fn", f: t, a: atom() };
      return { t: "fn", f: t, a: power() };
    }
    if (t === "x") return { t: "var" };
    if (t in CONSTS) return { t: "num", v: CONSTS[t] };
    throw new Error(`unknown symbol ${t}`);
  }
  const n = expr();
  if (i !== toks.length) throw new Error("trailing input");
  return n;
}

function evalAt(n: Node, x: number): number {
  switch (n.t) {
    case "num": return n.v;
    case "var": return x;
    case "neg": return -evalAt(n.a, x);
    case "fn": return FUNCS[n.f](evalAt(n.a, x));
    case "bin": {
      const a = evalAt(n.a, x), b = evalAt(n.b, x);
      return n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : n.op === "/" ? a / b : Math.pow(a, b);
    }
  }
}

const SAMPLES = [0.31, 0.57, 0.83, 1.12, 1.37, 1.64, 2.09, 2.41];
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const hasVar = (n: Node): boolean => n.t === "var" || (n.t === "neg" || n.t === "fn" ? hasVar(n.a) : n.t === "bin" ? hasVar(n.a) || hasVar(n.b) : false);

function equivalent(student: Node, ref: Node, modConst: boolean): boolean {
  if (!hasVar(student) && !hasVar(ref)) return close(evalAt(student, 0), evalAt(ref, 0));
  let used = 0, offset: number | null = null;
  for (const x of SAMPLES) {
    const s = evalAt(student, x), r = evalAt(ref, x);
    if (!Number.isFinite(s) || !Number.isFinite(r)) continue;
    used++;
    if (modConst) {
      const d = s - r;
      if (offset === null) offset = d; else if (!close(d, offset)) return false;
    } else if (!close(s, r)) return false;
  }
  return used >= 5;
}

/** "x = 2 or x = 3", "2, 3", "x=pi/6" -> numbers. */
function parseRoots(text: string): number[] {
  const parts = text.replace(/\band\b|\bor\b/gi, ",").replace(/;/g, ",").split(",").map((p) => p.trim()).filter(Boolean);
  return parts.map((p) => {
    const rhs = p.includes("=") ? p.split("=").pop()! : p;
    const v = evalAt(parse(rhs), NaN);
    if (!Number.isFinite(v)) throw new Error("not a number");
    return v;
  });
}

export function checkAnswer(problem: Problem, input: string): Verdict {
  const text = input.trim().replace(/^my answer is\s*/i, "");
  if (!text) return "unparsed";
  try {
    if (problem.kind === "solve") {
      const want = problem.roots!;
      const got = parseRoots(text);
      const hit = (r: number) => got.some((g) => close(g, r));
      const allRight = want.every(hit), noExtra = got.every((g) => want.some((r) => close(g, r)));
      if (allRight && noExtra) return "correct";
      return want.some(hit) && noExtra ? "partial" : "wrong";
    }
    const body = text.includes("=") ? text.split("=").pop()! : text;
    return equivalent(parse(body), parse(problem.ref!), !!problem.modConst) ? "correct" : "wrong";
  } catch {
    return "unparsed";
  }
}
