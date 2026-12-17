/** A tiny syntax colourer for the API page's code samples (Python and curl/bash, with JSON left inside strings and
 *  comments). It only splits text into coloured runs: joining the runs gives back the input exactly. No dependencies. */

export type TokenKind = "com" | "str" | "kw" | "num" | "fn" | "arg" | "flag" | "url" | "punc" | "plain";
export type Token = { kind: TokenKind; text: string };
export type Lang = "python" | "bash";

type Rule = [TokenKind, RegExp];

const PYTHON: Rule[] = [
  ["com", /#.*/y],
  ["str", /"[^"\n]*"|'[^'\n]*'/y],
  ["kw", /\b(?:from|import|if|elif|else|def|return|for|in|not|and|or|with|as|None|True|False)\b/y],
  ["num", /\b\d+(?:\.\d+)?\b/y],
  ["arg", /\b[A-Za-z_]\w*(?==(?!=))/y],
  ["fn", /\b[A-Za-z_]\w*(?=\()/y],
  ["punc", /[()[\]{}.,:=]/y],
];

const BASH: Rule[] = [
  ["com", /(?<=^|\s)#.*/y],
  ["str", /'[^'\n]*'|"[^"\n]*"/y],
  ["url", /https?:\/\/[^\s'"]+/y],
  ["flag", /(?<=\s)--?[A-Za-z][\w-]*/y],
  ["fn", /(?<=^)[a-z][\w-]*(?=\s)/y],
  ["punc", /\\$/y],
];

/** Split one line into tokens. */
function line(src: string, rules: Rule[]): Token[] {
  const out: Token[] = [];
  let plain = "";
  let i = 0;
  outer: while (i < src.length) {
    for (const [kind, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(src);
      if (m && m[0].length > 0) {
        if (plain) { out.push({ kind: "plain", text: plain }); plain = ""; }
        out.push({ kind, text: m[0] });
        i += m[0].length;
        continue outer;
      }
    }
    plain += src[i++];
  }
  if (plain) out.push({ kind: "plain", text: plain });
  return out;
}

/** Tokens per line (the newlines themselves are not included). */
export function highlight(src: string, lang: Lang): Token[][] {
  const rules = lang === "python" ? PYTHON : BASH;
  return src.split("\n").map((l) => line(l, rules));
}
