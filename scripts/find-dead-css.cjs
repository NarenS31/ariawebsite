// Finds CSS selectors that can never match: each names a class (outside :not()/:is()/[...]) that no source file can produce.
// Class names are read from string literals that look like class lists (including ${...} expressions in templates), from
// selectors passed to querySelector/closest/matches and classList calls, and from KaTeX's markup; `name${` in a template marks
// every class starting with `name` as used. Also drops @keyframes nothing refers to, and @media blocks left empty.
// Dry run by default (prints what it would remove); `node scripts/find-dead-css.cjs --write` rewrites the files.
// src/study is skipped (frozen live study). Check the output before writing: a class built some other way would be missed.
const fs = require('fs'), path = require('path');
const postcss = require('postcss');
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');
const walk = (d, out = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, out); else out.push(p); } return out; };
const srcFiles = [...walk(ROOT + '/src'), ...walk(ROOT + '/app'), ...walk(ROOT + '/public').filter(f => /\.(html|svg|js)$/.test(f))]
  .filter(f => /\.(tsx?|jsx?|mjs|md|mdx|json|html|svg)$/.test(f));
let corpus = srcFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
corpus += fs.readFileSync(ROOT + '/node_modules/katex/dist/katex.mjs', 'utf8'); // KaTeX writes its own class names via innerHTML
// Class names can only come from string literals that look like a class list ("a b--c"), from selectors handed to
// querySelector/closest/matches, or from KaTeX's own markup. JSX prose and sentences in data files are not class names.
const tokens = new Set();
const code = srcFiles.filter(f => /\.(tsx?|jsx?|mjs)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const addStr = (str) => {
  const toks = str.trim().split(/\s+/).filter(Boolean);
  if (toks.length && toks.every(t => /^[\w-]+$/.test(t))) toks.forEach(t => tokens.add(t));
};
// 1) A small lexer: strings, and template literals with their ${...} expressions lexed recursively.
const lex = (src) => {
  let i = 0;
  const readTemplate = () => { // at char after `
    let chunk = '';
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') { chunk += src[i + 1] || ''; i += 2; continue; }
      if (ch === '`') { i++; addStr(chunk); return; }
      if (ch === '$' && src[i + 1] === '{') { addStr(chunk); chunk = ''; i += 2; readExpr(); continue; }
      chunk += ch; i++;
    }
    addStr(chunk);
  };
  const readQuoted = (q) => {
    let str = '';
    while (i < src.length && src[i] !== q && src[i] !== '\n') { if (src[i] === '\\') { str += src[i + 1] || ''; i += 2; } else str += src[i++]; }
    i++; addStr(str);
  };
  const readExpr = () => { // until matching }
    let depth = 0;
    while (i < src.length) {
      const ch = src[i++];
      if (ch === '{') depth++;
      else if (ch === '}') { if (depth-- === 0) return; }
      else if (ch === '"' || ch === "'") readQuoted(ch);
      else if (ch === '`') readTemplate();
    }
  };
  while (i < src.length) {
    const ch = src[i++];
    if (ch === '/' && src[i] === '/') { while (i < src.length && src[i] !== '\n') i++; }
    else if (ch === '/' && src[i] === '*') { const e = src.indexOf('*/', i); i = e < 0 ? src.length : e + 2; }
    else if (ch === '"' || ch === "'") readQuoted(ch);
    else if (ch === '`') readTemplate();
  }
};
for (const f of srcFiles.filter(f => /\.(tsx?|jsx?|mjs)$/.test(f))) lex(fs.readFileSync(f, 'utf8'));
// 2) Independent passes, so a stray apostrophe in JSX prose cannot hide a class string from the lexer.
for (const re of [/"((?:[^"\\\n]|\\.)*)"/g, /'((?:[^'\\\n]|\\.)*)'/g, /`((?:[^`\\]|\\.)*)`/g])
  for (const m of code.matchAll(re)) for (const part of m[1].split(/\$\{|\}/)) { addStr(part); for (const q of part.matchAll(/["']([^"'\n]*)["']/g)) addStr(q[1]); }
for (const m of code.matchAll(/(?:querySelector(?:All)?|closest|matches)\(\s*["'`]([^"'`]+)/g)) for (const c of m[1].matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) tokens.add(c[1]);
for (const m of code.matchAll(/classList\.\w+\(([^)]*)\)/g)) for (const c of m[1].matchAll(/[\w-]+/g)) tokens.add(c[0]);
const katex = fs.readFileSync(ROOT + '/node_modules/katex/dist/katex.mjs', 'utf8');
for (const t of katex.split(/[^\w-]+/)) tokens.add(t);
const prefixes = new Set([...corpus.matchAll(/([A-Za-z][\w-]*)\$\{/g)].map(m => m[1]));
const used = c => tokens.has(c) || [...prefixes].some(p => c.startsWith(p));
const cssFiles = walk(ROOT + '/src').filter(f => f.endsWith('.css') && !f.includes('/src/study/'));
const allCss = cssFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
// Classes outside (), [] and strings only: a missing class inside :not()/:is()/:where() does not make a selector dead.
const topLevelClasses = sel => {
  let depth = 0, out = '', q = null;
  for (const ch of sel) {
    if (q) { if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; continue; }
    if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--; else if (!depth) out += ch;
  }
  if (out.includes('\\')) return []; // escaped names: leave alone
  return [...out.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]);
};
let report = [], totalBefore = 0, totalAfter = 0;
for (const file of cssFiles) {
  const css = fs.readFileSync(file, 'utf8');
  const root = postcss.parse(css, { from: file });
  const removed = new Set();
  root.walkRules(rule => {
    if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    const keep = [], drop = [];
    for (const s of rule.selectors) (topLevelClasses(s).every(used) ? keep : drop).push(s);
    if (!drop.length) return;
    report.push(`${path.relative(ROOT, file)}: ${drop.join(', ')}  [missing: ${[...new Set(drop.flatMap(x => topLevelClasses(x).filter(c => !used(c))))].join(' ')}]`);
    if (keep.length) rule.selectors = keep; else { removed.add(rule); rule.remove(); }
  });
  // @keyframes no longer referenced anywhere (CSS or source)
  root.walkAtRules(/keyframes$/i, at => {
    const name = at.params.trim();
    const rest = allCss.replace(new RegExp(`@(-webkit-)?keyframes\\s+${name}\\b`, 'g'), '');
    const re = new RegExp(`(?<![\\w-])${name}(?![\\w-])`);
    if (!re.test(rest) && !re.test(corpus)) { report.push(`${path.relative(ROOT, file)}: @keyframes ${name}`); at.remove(); }
  });
  // drop at-rules left empty, repeat for nesting
  for (let i = 0; i < 4; i++) root.walkAtRules(at => { if (at.nodes && at.nodes.filter(n => n.type !== 'comment').length === 0 && !/font-face|page/i.test(at.name)) at.remove(); });
  const out = root.toString();
  totalBefore += css.length; totalAfter += out.length;
  if (WRITE && out !== css) fs.writeFileSync(file, out);
  if (out !== css) console.error(`${path.relative(ROOT, file)}: ${css.length} -> ${out.length} bytes`);
}
console.log(report.join('\n'));
console.error(`total ${totalBefore} -> ${totalAfter} bytes; ${report.length} removals${WRITE ? '' : ' (dry run)'}`);
