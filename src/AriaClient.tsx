"use client";

import { AnimatePresence, LazyMotion, m, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import AriaLogo from "./AriaLogo";
import ThemeToggle from "./system/ThemeToggle";

// framer-motion's animation code (the same domAnimation feature set: animate, exit, whileInView, hover/tap) is fetched as its own
// chunk right after hydration instead of riding in every page's first-load JavaScript. Every `m.*` below renders the same
// element straight away and starts animating once the features arrive, which is well before anyone can open a menu.
const motionFeatures = () => import("./motionFeatures").then((mod) => mod.default);

// Header menus (Linear-style): the ARIA tutor (product), the ARIA-Pace research, and the project. Each opens a panel.
type NavLink = { label: string; href: string; note?: string };
const navGroups: { id: string; label: string; columns: { title: string; links: NavLink[] }[] }[] = [
  { id: "product", label: "Product", columns: [
    { title: "ARIA tutor", links: [
      { label: "Practice", href: "/practice", note: "Paste or type a problem and work it step by step." },
      { label: "For tutors", href: "/tutor", note: "Create a room link for your students." },
      { label: "How it works", href: "/#how-it-works", note: "Paste, solve one step at a time, review your replay." },
    ] },
    { title: "Details", links: [
      { label: "How the tutor decides", href: "/methodology#how-the-tutor-decides" },
      { label: "Privacy and data", href: "/privacy" },
    ] },
  ] },
  { id: "research", label: "Research", columns: [
    { title: "Research", links: [
      { label: "Overview", href: "/research", note: "What the evidence shows, and what it does not." },
      { label: "Paper", href: "/research/paper", note: "CALE-AI 2027, a workshop at AAAI-27." },
      { label: "Try it", href: "/research/try", note: "Replay three sessions." },
      { label: "API", href: "/research/api", note: "Three lines to gate your own tutor." },
    ] },
    { title: "Technical details", links: [
      { label: "ARIA-Pace results", href: "/pace" },
      { label: "Results", href: "/research/results" },
      { label: "Limitations", href: "/research/limitations" },
      { label: "Methodology", href: "/methodology" },
      { label: "Background", href: "/research/background" },
      { label: "Roadmap", href: "/roadmap" },
    ] },
  ] },
  { id: "about", label: "About", columns: [
    { title: "Project", links: [
      { label: "About ARIA", href: "/about", note: "A student-led research initiative." },
      { label: "Team", href: "/team", note: "Naren Saravanan and Karthik Malireddy." },
      { label: "Updates", href: "/updates", note: "What has changed, newest first." },
    ] },
    { title: "Get involved", links: [
      { label: "Join ARIA", href: "/join" },
      { label: "Collaborate", href: "/collaborate" },
      { label: "For researchers", href: "/researchers" },
      { label: "Contact", href: "mailto:11narensara11@gmail.com" },
    ] },
  ] },
];

const thoughtStates = {
  confused: {
    label: "Uncertain",
    student: "I know I have seen this kind of equation before, but I cannot tell which step comes next.",
    aria: "Which step still feels solid? Start there, then name the first line where it stops making sense.",
    signal: "Observed: uncertainty + help-seeking",
  },
  rushing: {
    label: "Self-correcting",
    student: "Wait, I multiplied before distributing. I need to work out what the question asks first.",
    aria: "What will you identify before you calculate again?",
    signal: "Observed: self-correction + task orientation",
  },
  stuck: {
    label: "Asking for help",
    student: "I do not know where to start. Can you give me a hint without solving it?",
    aria: "What quantity does the problem give you, and what quantity does it ask you to find?",
    signal: "Observed: explicit help request",
  },
} as const;

type ThoughtState = keyof typeof thoughtStates;

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <LazyMotion features={motionFeatures}>
    <m.div
      className={className}
      initial={false}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.52, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
    </LazyMotion>
  );
}

export function Navigation() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [panel, setPanel] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number>(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 84);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  useEffect(() => {
    if (!open && !panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panel) {
        const btn = headerRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${panel}"]`);
        setPanel(null);
        btn?.focus();
      }
      if (open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onDown = (event: PointerEvent) => {
      if (panel && headerRef.current && !headerRef.current.contains(event.target as Node)) setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [open, panel]);

  // Hover opens after a short pause (so passing over the header doesn't flash panels); leaving closes after a grace period.
  const hoverOpen = (id: string) => { window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setPanel(id), panel ? 0 : 90); };
  const hoverClose = () => { window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setPanel(null), 180); };
  const active = navGroups.find((g) => g.id === panel);

  // Keyboard: a panel closes once focus leaves its menu (so it never covers what Tab moves to next), and the phone menu
  // closes once focus leaves the header (the page behind it is covered while it is open). Arrow keys move through an open
  // panel's links (Down on its button opens it and goes to the first); Home/End go to the first/last link.
  const onMenuBlur = (e: React.FocusEvent<HTMLLIElement>, id: string) => {
    const to = e.relatedTarget as Node | null;
    if (to && !e.currentTarget.contains(to)) setPanel((p) => (p === id ? null : p));
  };
  const onHeaderBlur = (e: React.FocusEvent<HTMLElement>) => {
    const to = e.relatedTarget as Node | null;
    if (open && to && !e.currentTarget.contains(to)) setOpen(false);
  };
  const onMenuKey = (e: React.KeyboardEvent<HTMLLIElement>, id: string) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const li = e.currentTarget;
    const links = () => [...li.querySelectorAll<HTMLAnchorElement>(".nav-panel a")];
    const onButton = (e.target as Element).matches("button");
    if (onButton && (e.key === "Home" || e.key === "End")) return;
    e.preventDefault();
    if (onButton && panel !== id) {
      setPanel(id);
      requestAnimationFrame(() => { const l = links(); (e.key === "ArrowUp" ? l[l.length - 1] : l[0])?.focus(); });
      return;
    }
    const l = links();
    if (!l.length) return;
    const i = l.indexOf(document.activeElement as HTMLAnchorElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : e.key === "ArrowDown" ? (i < 0 ? 0 : Math.min(l.length - 1, i + 1)) : (i < 0 ? l.length - 1 : Math.max(0, i - 1));
    l[next]?.focus();
  };

  return (
    <LazyMotion features={motionFeatures}>
    <header ref={headerRef} className={`site-header${compact ? " site-header--compact" : ""}`} onBlur={onHeaderBlur} onPointerLeave={(e) => { if (e.pointerType === "mouse") hoverClose(); }}>
      <div className="site-nav shell">
        <a className="wordmark" href="/">
          <AriaLogo />
        </a>
        <nav className="nav-links nav-menus" aria-label="Main navigation">
          <ul>
            {navGroups.map((g) => (
              <li key={g.id} onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverOpen(g.id); }} onBlur={(e) => onMenuBlur(e, g.id)} onKeyDown={(e) => onMenuKey(e, g.id)}>
                <button
                  type="button"
                  data-menu={g.id}
                  className="nav-menus__btn"
                  aria-expanded={panel === g.id}
                  aria-controls={`menu-${g.id}`}
                  onClick={() => setPanel((p) => (p === g.id ? null : g.id))}
                >
                  {g.label}
                  <i aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {panel === g.id && active && (
          <m.div
            key={active.id}
            id={`menu-${active.id}`}
            className="nav-panel"
            onPointerEnter={() => window.clearTimeout(hoverTimer.current)}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={reduceMotion ? { duration: 0.12 } : { type: "spring", bounce: 0, duration: 0.24 }}
          >
            <div className="nav-panel__in shell">
              {active.columns.map((col) => (
                <div key={col.title} className="nav-panel__col">
                  <p className="nav-panel__title">{col.title}</p>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} onClick={() => setPanel(null)} className={l.note ? "has-note" : undefined}>
                          <span>{l.label}</span>
                          {l.note ? <small>{l.note}</small> : null}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </m.div>
        )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
          <ThemeToggle />
          <a className="nav-menus__cta" href="/practice">Practice</a>
        </nav>
        <div className="nav-theme-mobile"><ThemeToggle /></div>
        <button
          ref={toggle}
          className="menu-button"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span>{open ? "Close" : "Menu"}</span>
          <i aria-hidden="true" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-menu"
            className="mobile-menu mobile-menu--grouped"
            aria-label="Mobile navigation"
            // Grows out of the Menu button and leaves the same way (critically damped, no bounce).
            style={{ transformOrigin: "top right" }}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            transition={reduceMotion ? { duration: 0.15 } : { type: "spring", bounce: 0, duration: 0.3 }}
          >
            {navGroups.map((g) => (
              <div key={g.id} className="mobile-menu__group">
                <p className="mobile-menu__h">{g.label}</p>
                {g.columns.flatMap((c) => c.links).map((l) => (
                  <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
                ))}
              </div>
            ))}
          </m.nav>
        )}
      </AnimatePresence>
    </header>
    </LazyMotion>
  );
}

export function ThoughtPlayground() {
  const [active, setActive] = useState<ThoughtState>("confused");
  const panelId = useId();
  const current = thoughtStates[active];
  const keys = Object.keys(thoughtStates) as ThoughtState[];

  return (
    <LazyMotion features={motionFeatures}>
    <div className="thought-playground">
      <div className="playground-top">
        <span className="live-label">Example interaction</span>
        <span>Select a student message</span>
      </div>
      <div className="state-tabs" role="tablist" aria-label="Observable student reasoning moves">
        {keys.map((key, i) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${panelId}-tab-${key}`}
            aria-selected={active === key}
            aria-controls={panelId}
            tabIndex={active === key ? 0 : -1}
            onClick={() => setActive(key)}
            onKeyDown={(e) => {
              const n = keys.length;
              const j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
              if (j === undefined) return;
              e.preventDefault();
              const next = keys[(j + n) % n];
              setActive(next);
              document.getElementById(`${panelId}-tab-${next}`)?.focus();
            }}
          >
            {thoughtStates[key].label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <m.div
          className="thought-panel"
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${panelId}-tab-${active}`}
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ type: "spring", bounce: 0, duration: 0.25 }}
        >
          <div className="student-bubble">
            <span>Student says</span>
            <p>“{current.student}”</p>
          </div>
          <div className="signal-line" aria-label={`Signal: ${current.signal}`}>
            <span>{current.signal}</span>
            <b aria-hidden="true">→</b>
          </div>
          <div className="aria-bubble">
            <div>
              <img src="/aria-symbol.svg" width="28" height="28" alt="" />
              <span>ARIA asks</span>
            </div>
            <p>“{current.aria}”</p>
          </div>
        </m.div>
      </AnimatePresence>
      <p className="playground-note">
        In the summit demo, whether a step was right or wrong came from the math checker. The student&rsquo;s words were
        used only to notice uncertainty, frustration, and requests for help. ARIA does not diagnose
        a hidden mental state, ability, emotion, or disability.
      </p>
    </div>
    </LazyMotion>
  );
}

export function SummitFollowUp() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const now = Date.now();
    setVisible(
      now >= Date.parse("2026-10-19T00:00:00-04:00") && now < Date.parse("2026-10-28T00:00:00-04:00"),
    );
  }, []);
  if (!visible) return null;
  return (
    <aside className="summit-followup" aria-label="Summit follow-up">
      <div className="shell">
        <strong>Met us at Khan Lab School?</strong>
        <a href="#preview">See the examples</a>
        <a href="/activity">Try the teacher activity</a>
        <a href="/participate">Plan a classroom evaluation</a>
        <a href="/pace">See the evidence</a>
      </div>
    </aside>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.22 });
  return (
    <LazyMotion features={motionFeatures}>
      <m.div className="page-progress" style={{ scaleX: progress }} />
    </LazyMotion>
  );
}
