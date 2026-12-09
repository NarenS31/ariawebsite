"use client";

import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";
import { richParts, toTex } from "./tex";

const render = (tex: string, display: boolean) => katex.renderToString(tex, { throwOnError: false, displayMode: display, output: "htmlAndMathml", trust: false, strict: "ignore" });

/** Typed math, rendered with KaTeX. Prose stays prose; runs like "3(x - 4) = 2x + 5" become typeset math. */
export default function Math({ text, className, display = false }: { text: string; className?: string; display?: boolean }) {
  const parts = useMemo(() => richParts(text), [text]);
  return (
    <span className={className}>
      {parts.map((p, i) => p.math
        ? <span key={i} className="prac__tex" dangerouslySetInnerHTML={{ __html: render(p.text.startsWith("\\") || text.includes("$") ? p.text : toTex(p.text), display) }} />
        : <span key={i}>{p.text}</span>)}
    </span>
  );
}
