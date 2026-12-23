const KEY = "aria-preloaded";
const COUNT_MS = 380; // short: a brand beat, not a wait (380 ms since 2026-12-18 speed pass)
const OUT_MS = 420; // matches the .sys-pre clip-path / opacity transition in dark.css

// The whole intro runs from this inline script, so it starts at first paint instead of waiting for React to download and
// hydrate (on a throttled phone that wait used to hold the hero behind the overlay for ~1.3 s more than the count itself).
// It plays once per browser (localStorage, so a new tab does not replay it), never under reduced motion, and never after a
// client-side navigation: scripts inserted by React do not execute, and the overlay is display:none unless <html> has pre-run.
// Wrapped in try so private modes cannot break the page; if storage is unreadable the intro is skipped.
const BOOT = `try{(function(){var d=document.documentElement,K="${KEY}",s=1;try{s=localStorage.getItem(K)||sessionStorage.getItem(K)}catch(e){}
if(s||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("pre-done");return}
d.classList.add("pre-run");try{localStorage.setItem(K,"1")}catch(e){}
var el,n,raf,t0,done=0;
function find(){if(!el){el=document.querySelector(".sys-pre");n=el&&el.querySelector(".sys-pre__n")}return el}
function set(v){el.style.setProperty("--p",v/100);if(n)n.textContent=("00"+v).slice(-3)}
function finish(){if(done)return;done=1;cancelAnimationFrame(raf);removeEventListener("pointerdown",finish);removeEventListener("keydown",finish);
d.classList.remove("pre-run");d.classList.add("pre-done");if(find()){set(100);el.classList.add("sys-pre--out");setTimeout(function(){el.hidden=true},${OUT_MS})}}
function tick(t){if(done)return;if(!find()){if(document.readyState!=="loading")return finish();raf=requestAnimationFrame(tick);return}
if(t0==null)t0=t;var p=Math.min(1,(t-t0)/${COUNT_MS});set(Math.round(100*(1-Math.pow(1-p,3))));
if(p<1)raf=requestAnimationFrame(tick);else setTimeout(finish,60)}
raf=requestAnimationFrame(tick);addEventListener("pointerdown",finish);addEventListener("keydown",finish)})()}catch(e){document.documentElement.classList.add("pre-done")}`;

/** Home-page preloader: counts to 100 while the ARIA crossbar (the hint) draws in, then clears from the centre.
 *  First visit only, skippable with any click or key, absent under reduced motion and without JavaScript.
 *  Server-rendered with static props so React never re-renders it; the inline script owns the count, so hydration is told
 *  to accept whatever the script has written by then (suppressHydrationWarning on the two nodes it touches).
 *  Decorative only (aria-hidden, never focusable); the page underneath is fully rendered and reachable the whole time. */
export function Preloader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <noscript><style>{".sys-pre{display:none}"}</style></noscript>
      <div className="sys-pre" aria-hidden="true" suppressHydrationWarning style={{ ["--p" as string]: 0 }}>
        <svg className="sys-pre__mark" viewBox="0 0 64 64" fill="none">
          <path className="sys-pre__bar" d="M19 38h26" stroke="#EFB928" strokeWidth="8" pathLength={1} />
          <path className="sys-pre__a" d="M9 54 32 9l23 45" stroke="#F3F1EA" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        </svg>
        <span className="sys-pre__n sys-num" suppressHydrationWarning>000</span>
      </div>
    </>
  );
}
