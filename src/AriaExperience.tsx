"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { metrics, team } from "./data";
import AriaLogo from "./AriaLogo";
import MathPreview from "./MathPreview";
import { ConferenceInvitation, ConferenceResearch, EvidenceSummary, StudentValue } from "./HomeSections";
import { SITE_UPDATED, siteUpdatedLong } from "./siteDate";

const summitTicketsUrl =
  "https://www.eventbrite.com/e/ai-in-education-summit-2026-khan-lab-school-tickets-1988581168807?aff=oddtdtcreator";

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
      { label: "How the tutor decides", href: "/method" },
      { label: "Privacy and data", href: "/privacy" },
    ] },
  ] },
  { id: "research", label: "Research", columns: [
    { title: "ARIA-Pace", links: [
      { label: "Overview", href: "/research", note: "What the evidence shows, and what it does not." },
      { label: "ARIA-Pace", href: "/pace", note: "The timing rule and its locked-test results." },
      { label: "Paper", href: "/research/paper", note: "CALE-AI 2027, a workshop at AAAI-27." },
      { label: "Results", href: "/research/results", note: "What we have measured so far." },
    ] },
    { title: "Go deeper", links: [
      { label: "Limitations", href: "/research/limitations" },
      { label: "Try it", href: "/research/try" },
      { label: "API", href: "/research/api" },
      { label: "Background", href: "/research/background" },
      { label: "Methodology", href: "/methodology" },
      { label: "Roadmap", href: "/roadmap" },
    ] },
  ] },
  { id: "about", label: "About", columns: [
    { title: "Project", links: [
      { label: "About ARIA", href: "/about", note: "A student-led research initiative." },
      { label: "Team", href: "/team", note: "Naren Saravanan and Karthik Malireddy." },
    ] },
    { title: "Get involved", links: [
      { label: "Join ARIA", href: "/join" },
      { label: "Collaborate", href: "/collaborate" },
      { label: "For researchers", href: "/researchers" },
      { label: "Contact", href: "mailto:11narensara11@gmail.com" },
    ] },
  ] },
];

const footerGroups = [
  { label: "Product", links: [
    { label: "Practice", href: "/practice" },
    { label: "Tutors", href: "/tutor" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "How the tutor decides", href: "/method" },
    { label: "Privacy and data", href: "/privacy" },
  ] },
  { label: "Research", links: [
    { label: "Research and results", href: "/research" },
    { label: "Methodology", href: "/methodology" },
    { label: "ARIA-Pace benchmark", href: "/pace" },
    { label: "For researchers", href: "/researchers" },
    { label: "Roadmap", href: "/roadmap" },
  ] },
  { label: "Project", links: [
    { label: "About", href: "/about" },
    { label: "Team", href: "/team" },
    { label: "Teacher activity", href: "/activity" },
    { label: "For educators", href: "/participate" },
    { label: "For students", href: "/students" },
    { label: "Join ARIA", href: "/join" },
    { label: "Summit record (Oct 24, 2026)", href: "/roadmap#summit" },
    { label: "Contact", href: "mailto:11narensara11@gmail.com" },
  ] },
] as const;

const overviewCards = [
  {
    href: "/pace",
    kicker: "The timing model",
    title: "ARIA-Pace",
    body: "ARIA-Pace combines a knowledge-tracing model fitted on logs from 4,163 students with a rule for when to offer help. Under a high interruption cost and the three-correct-in-a-row mastery definition, it hinted 52% fewer skill sequences than always helping after a wrong step and missed help in 3.7% of stuck sequences.",
    cta: "Results and protocol",
  },
  {
    href: "/about",
    kicker: "Motivation and scope",
    title: "About",
    body: "Learn why we study the timing of help, why we focus on mathematics, and what the project does and does not claim.",
    cta: "Read more",
  },
  {
    href: "/method",
    kicker: "How the tutor works",
    title: "Method",
    body: "Each step is checked (an answer key for ARIA’s own problems, the AI tutor or the student for pasted ones) before the policy decides whether to offer help. Hints climb a four-stage ladder and never give the student’s final answer.",
    cta: "Read more",
  },
  {
    href: "/research",
    kicker: "Evidence so far",
    title: "Research",
    body: "Explore our software checks and offline replay of real student logs, along with their limitations and the questions they cannot answer.",
    cta: "Results and limitations",
  },
  {
    href: "/roadmap",
    kicker: "Where the work is",
    title: "Roadmap",
    body: "Our roadmap follows five phases and identifies the current stage. Student interviews and classroom evaluation are planned, subject to ethics review.",
    cta: "See the phases",
  },
  {
    href: "/collaborate",
    kicker: "Teachers, students, researchers",
    title: "Collaborate",
    body: "Review the study design, host a small offline pilot, share your experience with tutoring tools, or critique the methods. Criticism now is worth more than defence later.",
    cta: "Get in touch",
  },
] as const;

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

const mathReasons = [
  {
    number: "01",
    title: "Problem-solving has clear steps.",
    body: "A math problem breaks into discrete, observable moves — set up the equation, isolate the variable, check the result. That structure lets ARIA point to where a student stopped instead of guessing that they are generally confused.",
  },
  {
    number: "02",
    title: "Right and wrong are unambiguous.",
    body: "Unlike an essay, a math step is either valid or it is not. That gives an honest correctness signal for whether a scaffold actually helped, and makes it harder for us to claim success without evidence.",
  },
  {
    number: "03",
    title: "Learning outcomes are measurable.",
    body: "Attempts before giving up, time to a correct step, errors repeated across problems, and independent retries are all measurable in math. These are outcomes we can test rather than impressions we can only describe.",
  },
] as const;

const helpLevels = [
  {
    mark: "Stage",
    level: "1",
    title: "Productive Struggle — Hints Held",
    body: "On a first wrong try, the ARIA-Pace timing rule (quiet profile) estimates how likely the student is to be stuck. If the session is inside the rule’s observation window and that risk is below the bar, the tutor holds the hint and only tells the student to keep going; outside the window it moves straight to Stage 2 or 3. A right step never gets a hint. Asking for help skips this stage: a request for a hint always starts at Stage 2.",
    example: "Productive Struggle — Hints Held. Keep going: reread your last line and try the next move.",
    gate: "First wrong try, risk below the bar",
    tone: "pear",
  },
  {
    mark: "Stage",
    level: "2",
    title: "Rule cue",
    body: "The first nudge on a problem names the property or theorem that applies, in plain words, and asks one short check-in question. It may contain no digits. It is used when the risk is still below the bar and no nudge has been given yet on this problem.",
    example: "Which rule or property applies to the kind of expression in your last step?",
    gate: "First nudge, risk below the bar",
    tone: "cyan",
  },
  {
    mark: "Stage",
    level: "3",
    title: "Pinpoint check",
    body: "If a nudge has already been given, or the risk is at or above the bar, the tutor points at the exact place the work went off: a numbered step from the student’s own work, or a specific sign or term in a photo of their scratch work. It says what looks different, never what the corrected expression is.",
    example: "Compare your last line to the line before it: which single term or sign changed, and why?",
    gate: "Second nudge, or risk at or above the bar",
    tone: "coral",
  },
  {
    mark: "Stage",
    level: "4",
    title: "Twin example",
    body: "After three failed tries on the same problem (or a request for help once two nudges have been given), the tutor stops asking and shows a two-line worked example of a simpler problem of the same type with fresh numbers, then asks the student to apply the same pattern to their own step. The example is rejected if it repeats the student’s problem or uses any number from the problem or the student’s work, other than 0 and 1.",
    example: "Now try applying that same pattern to your step.",
    gate: "Three failed tries, or help asked for after two nudges",
    tone: "pear",
  },
] as const;

// What /practice distinguishes today. Each entry is grounded in app/api/tutor/route.ts, src/practice/ladder.ts,
// src/practice/core.ts (CUES, output guard) and src/practice/PracticeApp.tsx.
const practiceStates = [
  {
    name: "Right step",
    signal: "The step matches the answer key (ARIA’s own problems), the AI tutor reads it as right (pasted problems), or the student says it is right when the AI cannot tell.",
    response: "No hint. The tutor says the step checks out; when the AI made the call, it says so and that it can be wrong.",
  },
  {
    name: "Partly right or unreadable",
    signal: "On ARIA’s own problems, the answer key finds part of the answer, or cannot read the entry at all.",
    response: "A short cue asks for the rest of the answer, or shows the expected format. It is not counted as a wrong try.",
  },
  {
    name: "Cannot be checked",
    signal: "On a pasted problem, the AI tutor is unavailable or unsure.",
    response: "The student is asked whether they think the step is right, and that answer is used as the check.",
  },
  {
    name: "Wrong step",
    signal: "The step is checked as wrong.",
    response: "The timing rule and the ladder decide what happens: Productive Struggle — Hints Held on a low-risk first wrong try, otherwise a Rule cue, a Pinpoint check, or (after three failed tries) a Twin example.",
  },
  {
    name: "Asking for help",
    signal: "The student presses “I’m Actually Stuck — Request Hint”.",
    response: "A hint is never held on request. Each request climbs the ladder: a Rule cue, then a Pinpoint check, then a Twin example. The answer is never given.",
  },
  {
    name: "Finished",
    signal: "A right final answer on one of ARIA’s own problems, or the student presses “Complete & Review”.",
    response: "The tutor stops and shows a replay of the problem: steps, hints held, questions shown, and self-corrections, with a receipt the student can copy for a tutor.",
  },
] as const;

const watchedStates = [
  {
    name: "Making progress",
    signal: "The math engine verifies that the step is correct or partially correct.",
    response: "Stay quiet and show a “watching” indicator. Interrupting productive work is treated as an error, not a missed opportunity.",
  },
  {
    name: "Planning",
    signal: "The student restates the problem or sets up an approach before computing.",
    response: "Let it run. No prompt is offered while a plan is forming.",
  },
  {
    name: "Stuck",
    signal: "The math engine marks a step wrong, or the student stalls after a verified error.",
    response: "ARIA can offer one hint aimed at the next step the student has not produced. From the third attempt, a profile with a high bar may show a short note first and hold the hint until the risk is high enough.",
  },
  {
    name: "Frustrated or confused",
    signal: "The student uses explicit words to express frustration or confusion. These language flags never replace the mathematical correctness check.",
    response: "The tone of the help changes. The correctness verdict does not.",
  },
  {
    name: "Asking for the answer",
    signal: "The student directly asks to be told the result.",
    response: "ARIA declines to give the answer and gives a hint toward the first step. Every reply is checked so the answer cannot leak.",
  },
  {
    name: "Finished",
    signal: "The student gives a correct final answer.",
    response: "ARIA asks one short reflection question and then stops prompting.",
  },
] as const;

const roadmapPhases = [
  {
    phase: "Phase 1",
    status: "Complete",
    title: "Synthetic think-aloud data",
    body: "Generate think-aloud examples to build and test a first version of the system. This shows the pipeline works end to end. It does not show that it works for real students.",
  },
  {
    phase: "Phase 2",
    status: "Current",
    title: "Timing model on real student logs",
    body: "ARIA-Pace combines a knowledge-tracing model fitted on public student logs with a timing rule. We evaluated it on locked splits from 2009–10 and 2012–13. The second set of results remains unpublished until the dataset terms are confirmed. These evaluations replay historical logs rather than testing the tutor in a classroom.",
    href: "/pace",
  },
  {
    phase: "Phase 3",
    status: "Planned",
    title: "Student interviews",
    body: "We plan to interview students about where they get stuck in math, what help they have rejected, and how they want to interact. Ethics review and consent must come first.",
  },
  {
    phase: "Phase 4",
    status: "Planned",
    title: "Formative prototype testing",
    body: "We plan to observe small sessions where students use the prototype on math work. We will use these sessions to identify prompts that misfire, annoy, or get ignored and revise them before making outcome claims.",
  },
  {
    phase: "Phase 5",
    status: "Planned",
    title: "Classroom and teacher-informed evaluation",
    body: "We plan to design an evaluation with teachers in real instructional settings, using measures they consider meaningful. This stage would allow us to begin investigating learning outcomes.",
  },
] as const;

const openQuestions = [
  {
    number: "01",
    title: "Do students find the prompts helpful?",
    body: "A prompt a student experiences as nagging is worse than no prompt. We will ask students directly, in interviews and right after sessions, whether a given prompt helped, annoyed, or was ignored.",
  },
  {
    number: "02",
    title: "Do teachers agree with the policy about when to step in?",
    body: "The timing rule was tuned to a cost we chose. The test that matters is whether experienced teachers, shown the same student moments, would make the same call, and whether they agree with each other.",
  },
  {
    number: "03",
    title: "Does scaffolding improve persistence?",
    body: "We are looking at whether students attempt more steps before asking for an answer, and whether they return to a hard problem — not at whether the final answer was right.",
  },
  {
    number: "04",
    title: "What input do students actually prefer?",
    body: "We will investigate when students prefer text, tappable choices, or voice. We expect preferences to depend on the setting, especially whether students are working near peers.",
  },
] as const;

const limitations = [
  {
    heading: "The language classifier is built on synthetic think-aloud examples.",
    body: "That text was generated to imitate student reasoning. It was not collected from students in classrooms, and it has not been validated against human labels; it was evaluated only on synthetic messages, and accuracy fell when a different generator wrote them. The ARIA-Pace gate and its published results do not depend on it. In the demo its flags, which need an explicit feeling word, can add an affect-based reply or prompt a reply to a words-only message, but never override correctness.",
  },
  {
    heading: "The timing results come from replaying logs, not from students using ARIA.",
    body: "They show what the policy would have done on recorded behaviour. They cannot show that helping at that moment works, or that any student learned more. “Unnecessary interruption” is a proxy, since the logs contain no real interventions.",
  },
  {
    heading: "The cost settings are weights we chose.",
    body: "Quiet, balanced, and supportive are explicit trade-offs between interruption and delayed help. The cost of an interruption is an assumed weight in an offline simulation, not a measured harm: whether the quiet setting reduces frustration or preserves working memory has not been measured, and that needs a live comparison with students. Nothing shows that any group of learners corresponds to the settings.",
  },
  {
    heading: "The timing model was fitted on general math logs, not on calculus.",
    body: "Its parameters come from ASSISTments skill-builder math logs (grade level not stated). The demo applies them unchanged to algebra, trigonometry and calculus problems; they need re-calibration on the target domain before any deployment. The demo also uses one pooled parameter set rather than the per-skill parameters the evaluated policy used; on validation this changes about 14% of Quiet wrong-step decisions, so the demo approximates the evaluated policy. Response time was tested and did not clear the bar set in the specification before testing.",
  },
  {
    heading: "The interaction design is not yet validated.",
    body: "Hint wording and timing are informed judgments. Student interviews and prototype testing are how they get corrected.",
  },
  {
    heading: "The headline saving depends on how “stuck” is defined, and the checks cover BKT only.",
    body: "The 52% is under the 3-correct-in-a-row mastery definition, which is the ASSISTments skill-builder\u2019s own completion rule. Cross-validated on training and validation students, the quiet saving is 50.1% (95% CI 48.5 to 51.6) with 6.2% missed help under that rule and 7.1% to 41.6% under the four other definitions (exploratory, validation only). Missed help is about 4 to 6% (3.7% on the locked test). The analysis used BKT as the risk score only; the other risk models were not re-run.",
  },
  {
    heading: "We are not claiming classroom-validated learning gains.",
    body: "ARIA has not been shown to improve grades, retention, or transfer, and it is not a substitute for a teacher, a tutor, or an IEP support plan.",
  },
  {
    heading: "The summit demo used typed math only.",
    body: "The /practice workspace now accepts clipboard screenshots, drag-and-drop images, and scratchpad photos. Reading an image needs the AI tutor, and its reading can be wrong. The build shown at the summit took typed math only, and none of the results on this site were measured on image input.",
  },
  {
    heading: "Real-student evaluation is the next step.",
    body: "The claims on this site will change as that evidence arrives, including if it contradicts what we expected.",
  },
] as const;

const inspirations = [
  {
    title: "The assistance dilemma",
    href: "https://pslcdatashop.web.cmu.edu/KDDCup/FAQ/Koedinger-Aleven-EPR-07.pdf",
    body: "Koedinger and Aleven (2007) framed the question directly: when does giving help aid learning, and when does withholding it? ARIA-Pace treats that as a decision with an explicit cost for each kind of mistake.",
  },
  {
    title: "Wheel-spinning",
    href: "https://doi.org/10.1007/978-3-642-39112-5_44",
    body: "Beck and Gong (2013) described students who keep attempting a skill without ever mastering it. It is the outcome ARIA-Pace predicts, using the operationalisation of later ASSISTments work, and it can be read directly from logs without hand labelling.",
  },
  {
    title: "Knowledge tracing",
    href: "https://doi.org/10.1007/BF01099821",
    body: "Corbett and Anderson’s (1995) Bayesian Knowledge Tracing estimates mastery from a sequence of right and wrong answers. It is the risk model ARIA-Pace currently runs on; four neural models we trained, two single-skill and two that also see earlier attempts on other skills, did not improve the wheel-spinning ranking.",
  },
  {
    title: "Cognitive load",
    href: "https://doi.org/10.1207/s15516709cog1202_4",
    body: "Sweller (1988) examined how the demands of solving a problem can use up the working memory that learning needs. It informs our choice to keep each hint to one step, as described on the Method page; it is a design influence, not evidence that ARIA works.",
  },
] as const;

const ideas = [
  {
    title: "Learning with a more capable other",
    cite: "Vygotsky (1978), Mind in Society, Harvard University Press (a book; no DOI).",
    motive: "Vygotsky described the gap between what a learner can do alone and what they can do with a little guidance. It motivates ARIA\u2019s question of how much help is enough.",
    limit: "ARIA does not test it: we measure when a tutor speaks in old logs, not what a student can do with or without help.",
  },
  {
    title: "Metacognition",
    cite: "Flavell (1979), American Psychologist 34(10), 906\u2013911.",
    doi: "https://doi.org/10.1037/0003-066X.34.10.906",
    motive: "Flavell described people monitoring their own thinking. It motivates the idea that a student should get a chance to notice a wrong step before the tutor speaks.",
    limit: "ARIA does not test it: nothing here measures whether a student monitors their own thinking.",
  },
  {
    title: "Productive failure",
    cite: "Kapur (2008), Cognition and Instruction 26(3), 379\u2013424.",
    doi: "https://doi.org/10.1080/07370000802212669",
    motive: "Kapur studied learners who struggle with a problem before being shown the method. It motivates asking whether early help is always better.",
    limit: "ARIA does not test it: we have no learning outcomes, so we cannot say whether staying quiet helps students learn.",
  },
] as const;

const workflow = [
  {
    number: "01",
    verb: "Record",
    title: "The student writes the work one step at a time.",
    body: "Each step is a typed line or a photo of scratch work. For every step, /practice records whether it checked out and how long the student spent on it (capped at three minutes a step), and it records each time the student asks for a hint. It does not interpret the student’s words or feelings.",
    detail: "What is recorded is the step, its check, and the time.",
    tone: "pear",
  },
  {
    number: "02",
    verb: "Verify",
    title: "The step is checked before ARIA decides anything.",
    body: "On a problem from ARIA’s own set, the answer is checked against an answer key. On a pasted problem or a screenshot, the AI tutor judges the step, and the site says it can be wrong; if it cannot tell, the student is asked whether they think the step is right. A correct step is never treated as stuck.",
    detail: "Correctness comes from the math, not from the student’s tone.",
    tone: "cyan",
  },
  {
    number: "03",
    verb: "Scaffold",
    title: "ARIA holds back, then climbs a four-stage ladder.",
    body: "While the student is making progress, ARIA stays quiet. After a wrong step it either holds the hint (Stage 1) or gives one question or example from the next stage of the ladder below. The student’s own answer is never given.",
    detail: "The student keeps ownership of the work.",
    tone: "coral",
  },
  {
    number: "04",
    verb: "Review",
    title: "The replay shows how much help was needed.",
    body: "When the problem ends, the student sees a replay: thinking time, self-corrections made without a hint (a wrong step the tutor stayed quiet on, followed by a right one), hints held, hints asked for, and the step where the tutor first stepped in. The student can copy it as a receipt for a tutor.",
    detail: "Fewer hints and more self-corrections are what the support is for; nothing here measures learning.",
    tone: "mint",
  },
] as const;

function Reveal({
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
    <motion.div
      className={className}
      initial={false}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.52, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CharacterMark({ small = false }: { small?: boolean }) {
  return (
    <div className={`aria-character${small ? " aria-character--small" : ""}`} aria-hidden="true">
      <span className="aria-character__art">
        <span className="aria-character__spark" />
        <span className="aria-character__face">
          <i />
          <i />
          <b />
        </span>
        <span className="aria-character__thought aria-character__thought--one" />
        <span className="aria-character__thought aria-character__thought--two" />
      </span>
    </div>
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

  return (
    <header ref={headerRef} className={`site-header${compact ? " site-header--compact" : ""}`} onPointerLeave={(e) => { if (e.pointerType === "mouse") hoverClose(); }}>
      <div className="site-nav shell">
        <a className="wordmark" href="/" aria-label="ARIA">
          <AriaLogo />
        </a>
        <nav className="nav-links nav-menus" aria-label="Main navigation">
          <ul>
            {navGroups.map((g) => (
              <li key={g.id} onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverOpen(g.id); }}>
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
          <motion.div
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
          </motion.div>
        )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
          <a className="nav-menus__cta" href="/practice">Practice</a>
        </nav>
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
          <motion.nav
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
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function ThoughtPlayground() {
  const [active, setActive] = useState<ThoughtState>("confused");
  const panelId = useId();
  const current = thoughtStates[active];

  return (
    <div className="thought-playground">
      <div className="playground-top">
        <span className="live-label">Example interaction</span>
        <span>Select a student message</span>
      </div>
      <div className="state-tabs" role="tablist" aria-label="Observable student reasoning moves">
        {(Object.keys(thoughtStates) as ThoughtState[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === key}
            aria-controls={panelId}
            onClick={() => setActive(key)}
          >
            {thoughtStates[key].label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          className="thought-panel"
          id={panelId}
          role="tabpanel"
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
        </motion.div>
      </AnimatePresence>
      <p className="playground-note">
        In the summit demo, whether a step was right or wrong came from the math checker. The student&rsquo;s words were
        used only to notice uncertainty, frustration, and requests for help. ARIA does not diagnose
        a hidden mental state, ability, emotion, or disability.
      </p>
    </div>
  );
}

export function LanguageSignals() {
  return (
    <section className="section reasoning-examples" id="language-signals">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Language signals</p>
          <h2>Different moments. Different questions.</h2>
          <p>
            The <a href="/practice">/practice</a>{" "}tutor does not read feelings from what a student
            writes. Typed steps and images are treated only as math to check; any instruction
            written inside them, including a request for the answer, is ignored, and every reply
            is screened for answer reveals before it is shown. The signals that change what the
            tutor says are whether the step was right, how many tries have failed, how many hints
            have been given, and whether the student pressed &ldquo;I&rsquo;m Actually Stuck&rdquo;.
          </p>
        </div>
        <div className="section-intro" id="language-signals-summit">
          <p className="kicker">Summit demo (October 2026)</p>
          <h3>How the summit demo used the student&rsquo;s words</h3>
          <p>
            Kept for the record. The summit demo had a language analyzer that flagged explicit
            uncertainty, frustration, and requests for help. The examples below are from that
            build, not from /practice.
          </p>
        </div>
        <ThoughtPlayground />
      </div>
    </section>
  );
}

export function Hero() {
  return (
    <>
    <section className="hero" id="home">
      <div className="shell hero-layout">
        <div className="hero-copy">
          <Reveal>
            <p className="kicker">Built for independent thinking</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h1>
              <span className="highlight">ARIA</span> math tutor
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="hero-lede">
              Work through math one step at a time. ARIA checks your work and offers hints while
              you work toward your own answer. Explore the examples, then tell us when you would
              step in to help.
            </p>
          </Reveal>
          <Reveal className="hero-actions" delay={0.18}>
            <a className="btn btn--pear" href="/activity">
              Try the 2-minute activity <span aria-hidden="true">→</span>
            </a>
            <a className="text-link" href="#preview">
              See ARIA in action <span aria-hidden="true">↓</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
    <section className="demo-section" id="preview" aria-label="Example tutoring moments">
      <div className="shell">
        <Reveal delay={0.14}>
          <MathPreview />
        </Reveal>
      </div>
    </section>
    </>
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

export function About() {
  return (
    <section className="idea-section section" id="about">
      <div className="shell idea-layout">
        <div className="idea-statement">
          <p className="kicker">Motivation</p>
          <h2>
            Getting the answer is not the same as learning to recover.
            <span>ARIA asks whether a tutor that waits can strengthen independent reasoning.</span>
          </h2>
        </div>
        <div className="idea-notes">
          <Reveal>
            <article>
              <span>01</span>
              <h3>Origin</h3>
              <p>
                The question came from wanting to understand why tutors interrupt students who are
                mid-thought: help that arrives too fast removes the chance to plan, work through
                confusion, and recover when a strategy fails. That motivates the study; it is not
                evidence for it.
              </p>
            </article>
          </Reveal>
          <Reveal delay={0.08}>
            <article>
              <span>02</span>
              <h3>The gap</h3>
              <p>
                Most tutoring software responds to every step. The learning-sciences literature has
                long asked when help should be given and when it should be withheld (the assistance
                dilemma), but few tools treat staying quiet as a decision in its own right.
              </p>
            </article>
          </Reveal>
          <Reveal delay={0.16}>
            <article>
              <span>03</span>
              <h3>The research question</h3>
              <p>
                Can a tutor that verifies each step and chooses when to intervene reduce
                unnecessary interruptions without leaving stuck students unhelped, and does that
                timing change how students persist? ARIA is the instrument for asking it.
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function WhyMath() {
  return (
    <section className="why-math section" id="why-math">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Scope</p>
            <h2>Why the study is limited to mathematics.</h2>
          </div>
          <p>
            Mathematics is where a tutor&rsquo;s timing can be studied honestly before anyone
            claims it works elsewhere. Each step can be checked, so the decision to intervene can be
            tied to a verified error rather than to a guess about the student.
          </p>
        </div>
        <div className="why-math-grid">
          {mathReasons.map((reason, index) => (
            <Reveal key={reason.number} delay={index * 0.06}>
              <article className="why-math-card">
                <span>{reason.number}</span>
                <h3>{reason.title}</h3>
                <p>{reason.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="scope-note">
          <strong>This is a scope choice, not a hidden limitation.</strong>
          <p>
            Starting with math means ARIA is not a general homework assistant, and we make no claims
            about subjects we have not studied. If the approach holds up here, extending it is a
            later research question rather than a feature we are shipping now.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function HelpModel() {
  return (
    <section className="help-model section" id="help-model">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Intervention design</p>
          <h2>A four-stage ladder that escalates only as far as needed.</h2>
          <p>
            The <a href="/practice">/practice</a>{" "}tutor climbs a fixed four-stage ladder on each
            problem. The stage is chosen before the AI is called, from the timing rule&rsquo;s risk
            estimate, the number of failed tries, and the number of nudges already given. Every
            AI-written reply passes an output check that rejects answer reveals, instructions, and
            numbers the student has not seen; if a reply fails, a scripted question for the same
            stage is shown instead. The student&rsquo;s own answer is never given. Keeping each
            hint small is a design choice informed by work on cognitive load during problem
            solving (Sweller, 1988); it is a design influence, not evidence that ARIA works.{" "}
            <a href="/research/background#ideas">Ideas this builds on</a>.
          </p>
        </div>
        <ol className="level-list">
          {helpLevels.map((item) => (
            <li className={`level-card level-card--${item.tone}`} key={item.level}>
              <div className="level-card__mark">
                <span>{item.mark}</span>
                <strong>{item.level}</strong>
              </div>
              <div className="level-card__body">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.example ? <blockquote>“{item.example}”</blockquote> : null}
                <small>{item.gate}</small>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function WatchedStates() {
  return (
    <section className="watched section" id="states">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Intervention policy</p>
            <h2>Quiet does not always mean stuck.</h2>
          </div>
          <p>
            ARIA decides whether to speak before it decides what to say, and the decision rests
            on whether the step was right, not on how the student sounds. These are the
            situations the <a href="/practice">/practice</a>{" "}tutor distinguishes today.
          </p>
        </div>
        <div className="watched-grid">
          {practiceStates.map((state, index) => (
            <Reveal key={state.name} delay={index * 0.04}>
              <article className="watched-card">
                <h3>{state.name}</h3>
                <p>{state.signal}</p>
                <p className="watched-card__response">
                  <span>Response</span>
                  {state.response}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="privacy-note">
          <div>
            <span className="kicker">Privacy-aware interaction</span>
            <h3>Typed steps, a button, and optional images. No voice.</h3>
          </div>
          <p>
            In /practice a student types a step, presses a button, or adds a screenshot or a photo
            of their work. There is no voice input. Images are shrunk on the student&rsquo;s device
            and used for that turn only; our code does not store the problem, the step, or the
            image. See the <a href="/privacy#practice">privacy page</a>.
          </p>
        </Reveal>

        <div className="section-intro" id="states-summit" style={{ marginTop: "3rem" }}>
          <p className="kicker">Summit demo (October 2026)</p>
          <h3>What the summit demo distinguished</h3>
          <p>
            Kept for the record. This describes the tutor shown at the October 2026 summit (tag
            summit-2026-10-24-pace), which used a symbolic math engine and a language analyzer.
            The /practice tutor above does neither.
          </p>
        </div>
        <div className="watched-grid">
          {watchedStates.map((state, index) => (
            <Reveal key={state.name} delay={index * 0.04}>
              <article className="watched-card">
                <h3>{state.name}</h3>
                <p>{state.signal}</p>
                <p className="watched-card__response">
                  <span>Response</span>
                  {state.response}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="privacy-note">
          <div>
            <span className="kicker">Summit demo: privacy-aware interaction</span>
            {/* TODO: this repo has no summit-demo code, so whether the summit build offered voice input cannot be checked here.
                "Voice is optional" may describe a plan rather than a feature; confirm against the aria.kls summit tag. */}
            <h3>Text and lightweight choices first. Voice is optional.</h3>
          </div>
          <p>
            Most interactions are a tap, a selected step, or one short line of text. Voice input is
            never required. Students work in classrooms, shared rooms, and beside peers, and asking
            someone to talk through a problem out loud can be exposing rather than helpful. Speaking
            should be a preference the student chooses, not a condition of getting help.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function StudentFeedback() {
  return (
    <section className="feedback section" id="student-feedback">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Planned · Student interviews</p>
          <h2>From data we generated to students we listen to.</h2>
        </div>
        <div className="feedback-layout">
          <Reveal className="feedback-copy">
            <p>
              ARIA&rsquo;s language classifier was built on synthetic think-aloud examples: text
              generated to imitate how students describe their reasoning. The timing model has since
              been evaluated on real student logs, but no student has yet used ARIA in a study, and
              the logs record behaviour, not what students wanted.
            </p>
            <p>
              The next phase is structured interviews with students who struggle in mathematics,
              asking what happens when they get stuck and what kind of help has and has not worked.
              Interviews with minors require ethics review and parental consent, and will not begin
              until both are in place.
            </p>
            <p>
              What we learn is meant to change the system, not just the write-up: which situations
              the policy distinguishes, how hints are worded and chosen, and what the
              interface asks of a student who is already frustrated.
            </p>
          </Reveal>
          <Reveal className="feedback-questions" delay={0.08}>
            <span className="kicker">What we ask students</span>
            <ul>
              <li>
                <strong>Where do you actually get stuck?</strong>
                Setting up the problem, a specific step, or checking whether the answer is right.
              </li>
              <li>
                <strong>What do you do next?</strong>
                Re-read, guess, ask someone, look up the answer, or stop.
              </li>
              <li>
                <strong>What help has failed you?</strong>
                Which tutoring tools felt useless, condescending, or too slow to be worth it.
              </li>
              <li>
                <strong>What would you actually use?</strong>
                Typing, tapping a choice, or speaking, and what you would never use in a classroom.
              </li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Roadmap() {
  return (
    <section className="roadmap section" id="roadmap">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Research roadmap</p>
            <h2>Five phases, in order.</h2>
          </div>
          <p>
            Each phase has to hold up before the next one is worth running, and we are early in that
            sequence. Naming where we are is more useful than implying we are further along.
          </p>
        </div>
        <ol className="phase-track">
          {roadmapPhases.map((phase) => (
            <li
              className={`phase-card${phase.status === "Current" ? " phase-card--now" : ""}`}
              aria-current={phase.status === "Current" ? "step" : undefined}
              key={phase.phase}
            >
              <div className="phase-card__meta">
                <span>{phase.phase}</span>
                <em>{phase.status}</em>
              </div>
              <h3>{phase.title}</h3>
              <p>{phase.body}</p>
              {"href" in phase && (
                <a className="text-link" href={phase.href}>
                  Read the results <span aria-hidden="true">→</span>
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Limitations() {
  return (
    <section className="limitations section" id="limitations">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Limitations</p>
            <h2>What the current evidence does not show.</h2>
          </div>
          <p>
            ARIA is an early-stage research prototype. Each limitation below is a reason a claim
            on this site is phrased the way it is.
          </p>
        </div>
        <ul className="limitation-list">
          {limitations.map((item) => (
            <li key={item.heading}>
              <strong>{item.heading}</strong>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TestingNext() {
  return (
    <section className="testing-next section" id="testing-next">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Open questions</p>
          <h2>Four questions the current evidence cannot answer.</h2>
          <p>
            Log replay and software tests cannot answer these. Student interviews and prototype
            sessions are designed to, and any of them could come back against the design.
          </p>
        </div>
        <div className="question-grid">
          {openQuestions.map((question, index) => (
            <Reveal key={question.number} delay={index * 0.05}>
              <article className="question-card">
                <span>{question.number}</span>
                <h3>{question.title}</h3>
                <p>{question.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function IdeasBuildOn() {
  return (
    <section className="inspiration section" id="ideas">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Background</p>
            <h2>Ideas this builds on.</h2>
          </div>
          <p>
            These ideas motivated the question. Each one is listed with what ARIA does not test, so
            none of them should be read as support for a result. Cognitive load (Sweller, 1988) is
            described in the related-work cards below.
          </p>
        </div>
        <div className="inspiration-grid">
          {ideas.map((item) => (
            <article className="inspiration-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.motive}</p>
              <p><strong>{item.limit}</strong></p>
              <p><small>{item.cite}{"doi" in item ? <> <a href={item.doi}>DOI</a></> : null}</small></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Inspiration() {
  return (
    <section className="inspiration section" id="inspiration">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Related work</p>
            <h2>Research this work builds on.</h2>
          </div>
          <p>
            ARIA is a student project. These are the lines of learning-sciences research that
            define the question and the method; each card links to its source. The ARIA-Pace page
            cites the work behind its own definitions where it uses them.
          </p>
        </div>
        <div className="inspiration-grid">
          {inspirations.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.06}>
              <article className="inspiration-card">
                <h3><a href={item.href}>{item.title}</a></h3>
                <p>{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="inspiration-note">
          These are influences on our thinking, not endorsements or affiliations. We are not
          affiliated with the researchers or institutions behind this work, and nothing here should
          be read as their validation of ARIA.
        </p>
      </div>
    </section>
  );
}

// Summit demo (October 2026) layout, not /practice: per-term "verified" bars came from the summit build's symbolic
// checker, and the think-aloud and planning-trend panels describe signals /practice does not record.
// Not rendered anywhere (nothing calls it). There is no /practice version in the repo; if this is ever shown again,
// caption it "Summit demo (October 2026)" or redraw it from the /practice ledger (src/practice/replay.ts STATUS_LABEL).
function WorkflowVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="stage-visual visual-listen" aria-label="A student thought being captured">
        <span className="mini-avatar">S</span>
        <p>I think I multiply first… wait.</p>
        <div className="typing-track" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="stage-visual visual-state" aria-label="The student’s step is checked before ARIA decides anything">
        <div>
          <span>Step check</span>
          <strong>12x³ − 10x</strong>
          <small>Partial: two of three terms correct</small>
        </div>
        <ul>
          <li>
            <span>12x³ verified</span>
            <i className="bar bar--high" />
          </li>
          <li>
            <span>−10x verified</span>
            <i className="bar bar--high" />
          </li>
          <li>
            <span>+7 not yet written</span>
            <i className="bar bar--low" />
          </li>
        </ul>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="stage-visual visual-question" aria-label="ARIA asks a Socratic question">
        <CharacterMark small />
        <span>ARIA asks</span>
        <p>“Which part of your plan still feels reliable?”</p>
        <small>No answer revealed</small>
      </div>
    );
  }
  return (
    <div className="stage-visual visual-transfer" aria-label="Prompts decrease as independent planning grows">
      <div>
        <span>ARIA prompts</span>
        <i className="trend trend--down" />
      </div>
      <div>
        <span>Independent planning</span>
        <i className="trend trend--up" />
      </div>
      <strong>Step back as the student steps forward.</strong>
    </div>
  );
}

export function Workflow() {
  return (
    <section className="workflow section" id="workflow-details">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Method</p>
          <h2>Record, check, scaffold, review.</h2>
          <p>
            The cycle stays on the step in front of the student. The{" "}
            <a href="/practice">/practice</a> tutor records each step, checks it, decides whether
            to say anything, and ends with a replay of how much help the problem took.
          </p>
        </div>
        <ol className="workflow-flow">
          {workflow.map((stage, index) => (
            <li className={`workflow-card workflow-card--${stage.tone}`} key={stage.number}>
              <div className="workflow-card__top">
                <span className="workflow-card__number">0{index + 1}</span>
                <span className="workflow-card__verb">{stage.verb}</span>
              </div>
              <h3>{stage.title}</h3>
              <p>{stage.body}</p>
              <small>{stage.detail}</small>
              {index < workflow.length - 1 && (
                <span className="workflow-card__arrow" aria-hidden="true">→</span>
              )}
            </li>
          ))}
        </ol>
        {/* Each label below is a real /practice output: STATUS_LABEL (src/practice/replay.ts), STAGE_NAME[1]
            (src/practice/ladder.ts), and the replay's self-correction count (buildReplay). */}
        <div className="workflow-throughline">
          <span>Step 2</span>
          <strong>Check Sign or Algebra</strong>
          <i aria-hidden="true">→</i>
          <span>Tutor</span>
          <strong>Productive Struggle — Hints Held</strong>
          <i aria-hidden="true">→</i>
          <span>Step 3 right, then replay</span>
          <strong>Self-corrections, no hint: 1</strong>
        </div>
      </div>
    </section>
  );
}

export function Research({ compact = false }: { compact?: boolean }) {
  if (compact) return <EvidenceSummary />;
  return (
    <section className="research section" id="research">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Results to date</p>
            <h2>What we have measured so far.</h2>
          </div>
          <p>
            Software checks on synthetic text test whether the system behaves as designed. An
            offline replay of real student logs (ARIA-Pace) tests the timing policy. No study with
            students has been run.
          </p>
        </div>

        <div className="metric-mosaic">
          {metrics.map((metric, index) => (
            <Reveal
              className={`metric-tile metric-tile--${index + 1}`}
              key={metric.label}
              delay={index * 0.05}
            >
              <span>{metric.eyebrow}</span>
              <strong>{metric.value}</strong>
              <h3>{metric.label}</h3>
              <p>{metric.description}</p>
            </Reveal>
          ))}
        </div>

        {compact ? (
          <div className="hero-actions">
            <a className="btn btn--ink" href="/pace">
              ARIA-Pace results and protocol <span aria-hidden="true">→</span>
            </a>
            <a className="text-link" href="/research">
              All results and limitations <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : null}

        {compact ? null : (
        <Reveal className="results-sheet">
          <div className="results-sheet__head">
            <div>
              <span>Language classifier · development benchmark</span>
              <h3>Useful for finding failures. Not evidence of learning.</h3>
            </div>
            <p>This benchmark uses synthetic examples without independent human labels. The ARIA-Pace gate does not depend on this classifier.</p>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Development check</th>
                  <th scope="col">Current result</th>
                  <th scope="col">Plain-language meaning</th>
                  <th scope="col">Evidence level</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Same-generator synthetic recognition</th>
                  <td>84.6%</td>
                  <td>About 85 of 100 held-out simulated messages from the same generator matched their designed label; no human ground truth.</td>
                  <td>Synthetic development test</td>
                </tr>
                <tr>
                  <th scope="row">Balanced synthetic score</th>
                  <td>0.837</td>
                  <td>This score summarizes performance while giving each legacy state equal weight.</td>
                  <td>Synthetic development test</td>
                </tr>
                <tr>
                  <th scope="row">Writing-style stress test</th>
                  <td>9.05-point gap</td>
                  <td>Average accuracy changed when unfamiliar generators wrote the examples.</td>
                  <td>Cross-generator stress test</td>
                </tr>
                <tr>
                  <th scope="row">Independent human labels</th>
                  <td>Pending</td>
                  <td>Two trained annotators must label real student language before accuracy claims advance.</td>
                  <td>No result yet</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="research-caveat">
            <strong>What these numbers describe.</strong>
            <p>
              They test the language classifier on text written by language models in the same
              style as its training data. They cannot show that ARIA understands real students. In
              the summit demo (October 2026), whether to step in after a wrong step was decided by
              verified correctness and the timing model, not by this classifier. Its flags, which
              needed an explicit feeling word, could add an affect-based reply or prompt a reply to
              a words-only message, but never override correctness. The{" "}
              <a href="/practice">/practice</a> tutor does not use this classifier at all.
            </p>
          </div>
        </Reveal>
        )}

        {compact ? null : (
        <Reveal className="method-summary">
          <div className="method-summary__intro">
            <p className="kicker">Evidence gates</p>
            <h3>Each stronger claim needs a stronger kind of evidence.</h3>
            <p>
              The protocol separates software correctness, offline replay, educator judgment,
              real-language validation, feasibility with students, and learning outcomes. A result
              advances only the claim it tests.
            </p>
          </div>
          <ol className="method-summary__steps">
            <li>
              <span>01</span>
              <p>
                <strong>Done:</strong> We evaluated the timing policy once on a locked held-out split of
                2009–10 student logs and once on a locked 2012–13 split (those numbers are held
                until the dataset terms are confirmed, as on the ARIA-Pace page), with the
                specification committed before modeling.
              </p>
            </li>
            <li>
              <span>02</span>
              <p>
                <strong>Pending:</strong> Educators still need to review the problem bank and judge
                when the tutor should intervene.
              </p>
            </li>
            <li>
              <span>03</span>
              <p>
                <strong>Next:</strong> Validate the language flags on real student messages, split by complete student or
                session, against independent human labels.
              </p>
            </li>
            <li>
              <span>04</span>
              <p>
                <strong>Later:</strong> Run a reviewed feasibility pilot before testing learning and transfer against an
                active control.
              </p>
            </li>
          </ol>
          <a className="btn btn--ink" href="/methodology">
            Evaluation methodology <span aria-hidden="true">→</span>
          </a>
          <a className="text-link" href="/pace">
            ARIA-Pace results and protocol <span aria-hidden="true">→</span>
          </a>
        </Reveal>
        )}
      </div>
    </section>
  );
}

export function Summit() {
  return (
    <section className="summit section" id="summit">
      <div className="shell summit-layout">
        <div className="summit-date">
          <span>October</span>
          <strong>24</strong>
          <span>2026</span>
        </div>
        <div className="summit-copy">
          <h2>Khan Lab School AI in Education Summit</h2>
          <p className="summit-theme">
            Intentional Innovation: Keeping Learning Human in an AI World
          </p>
          {/* The summit line that used to sit in the site-wide top banner lives here now. */}
          <p>
            <strong>ARIA was presented at the Khan Lab School AI in Education Summit (October 24, 2026).</strong>
          </p>
          <p>
            The session plan: Naren Saravanan and Karthik Malireddy present ARIA&rsquo;s design, the
            ARIA-Pace results, and the limitations, and run a short activity asking teachers when they
            would step in. The aim was critique of the study design and, if a teacher was willing, a
            classroom pilot.
          </p>
          <dl>
            <div>
              <dt>When</dt>
              <dd>Saturday, October 24 · 8:00 AM to 5:00 PM PT</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>Khan Lab School · Mountain View, California</dd>
            </div>
          </dl>
          <a className="text-link" href={summitTicketsUrl} target="_blank" rel="noreferrer">
            Event details <span aria-hidden="true">↗</span>
          </a>
          <div className="summit-next-links">
            <a href="/activity">Try the two-minute teacher activity →</a>
            <a href="/join">Join ARIA →</a>
            <a href="/participate">Plan a school partnership →</a>
            <a href="/pace">Review the research →</a>
            <a href="/privacy">Privacy and data →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Researchers({ compact = false }: { compact?: boolean }) {
  return (
    <section className="team section" id="founders">
      <div className="shell">
        <div className="section-intro">
          <p className="kicker">Researchers</p>
          <h2>{compact ? "Meet the people behind ARIA." : "Who is doing the work."}</h2>
          <p>
            {compact ? "We are Naren Saravanan and Karthik Malireddy, student researchers at Marvin Ridge High School. We built ARIA to explore how a tutor can support students without taking over their work." : <>ARIA is a student-led project at Marvin Ridge High School. The question came from
            wanting to understand why tutors interrupt students who are mid-thought; the protocol is
            what keeps that motivation from becoming a claim. We are looking for a teacher or researcher to review the study design
            as an advisor.</>}
          </p>
        </div>
        <div className="team-list">
          {team.map((member, index) => (
            <Reveal className="team-person" key={member.name} delay={index * 0.08}>
              <div className="person-mark person-mark--photo" aria-hidden="true">
                <img
                  src={index === 0 ? "/naren-saravanan.webp" : "/karthik-malireddy.webp"}
                  alt=""
                />
              </div>
              <div>
                <span>{member.role}</span>
                <h3>{member.name}</h3>
                <p>
                  {member.school} · {member.location}
                </p>
              </div>
              <p>
                {index === 0
                  ? "Naren leads the research direction and timing-model study."
                  : "Karthik contributes to the research, system development, and tutor evaluation."}
              </p>
            </Reveal>
          ))}
        </div>
        {compact ? <div className="evidence-links"><a href="/collaborate">Work with us →</a><a href="mailto:11narensara11@gmail.com">Email the team →</a></div> : <div className="team-context">
          <p>
            <strong>Based in:</strong> Waxhaw, North Carolina · Eastern Time. School partnerships
            may involve remote support, agreed before any sessions.
          </p>
          <p>
            <strong>Advisor:</strong> open. We welcome educators and researchers to review the
            study design and consent process. <a href="/collaborate">See where we need help →</a>
          </p>
        </div>}
      </div>
    </section>
  );
}

export function Join() {
  const groups = [
    {
      label: "Teachers and advisors",
      text: "Review the study design, tell us which outcomes are worth measuring, or host a small classroom pilot: two or three sessions, offline, no student accounts. The pilot is designed so that student text stays on the device, but that is not yet promised (see the privacy page). We would rather have the design criticised now than defended later.",
      cta: "Review the study design",
      detail: { href: "/participate", label: "Classroom planning form" },
    },
    {
      label: "Students",
      text: "If you have struggled with math tutoring tools, tell us where you get stuck, which tools you stopped using, and whether you would type, tap, or speak. You do not need to be good at math to help.",
      cta: "Share your experience",
      detail: { href: "/students", label: "Three optional questions" },
    },
    {
      label: "Researchers",
      text: "Researchers can contribute permissioned student transcripts, independently annotate examples, review our consent and ethics protocol, or critique the methods of the ARIA-Pace study.",
      cta: "Discuss data or methods",
      detail: { href: "/researchers", label: "What we need from researchers" },
    },
  ];

  return (
    <section className="join section" id="join">
      <div className="shell">
        <div className="join-lead">
          <h2>Collaborate. The study design gains more from criticism now than from defence later.</h2>
          <a className="btn btn--pear" href="mailto:11narensara11@gmail.com?subject=ARIA%20research%20collaboration">
            Contact the researchers <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="join-paths">
          {groups.map((group, index) => (
            <article key={group.label}>
              <span>0{index + 1}</span>
              <h3>{group.label}</h3>
              <div className="join-path-body">
                <p>{group.text}</p>
                <a className="text-link" href={group.detail.href}>
                  {group.detail.label} <span aria-hidden="true">→</span>
                </a>
              </div>
              <a
                href={`mailto:11narensara11@gmail.com?subject=${encodeURIComponent(
                  `ARIA | ${group.label} collaboration`,
                )}`}
              >
                {group.cta} <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
        <div className="updates-panel">
          <div>
            <span>Research updates</span>
          </div>
          <h3>Occasional updates when there is new evidence.</h3>
          <p>We share results, limitations, and ways to participate when something changes, including when a result goes against the design.</p>
          <a
            className="btn btn--cyan"
            href="mailto:11narensara11@gmail.com?subject=Add%20me%20to%20ARIA%20research%20updates"
          >
            Request updates
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="sitefoot">
      <div className="shell sitefoot__in">
        {/* Footnotes, in the manner of large product sites: the site-wide qualifiers, in small type, above the directory.
            Each sentence is existing copy from the home page and /research, word for word. */}
        {/* Compact directory: one row of group headings; each opens its full list (native <details>, works without JS). */}
        <div className="sitefoot__dir">
          <a className="footer-wordmark sitefoot__mark" href="/" aria-label="ARIA">
            <AriaLogo />
          </a>
          {footerGroups.map((g) => (
            <details key={g.label} className="sitefoot__group">
              <summary>{g.label}</summary>
              <nav className="footer-group" aria-label={g.label}>
                {g.links.map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
              </nav>
            </details>
          ))}
        </div>

        {/* Footnotes: the site-wide qualifiers, word for word from the home page and /research, as one compact line. */}
        <p className="sitefoot__notes">
          <span><sup>1</sup> Peer-reviewed research, accepted to CALE-AI 2027 at AAAI-27 (non-archival).</span>{" "}
          <span><sup>2</sup> The rule that decides when to hold a hint was fit on public student logs and tested by offline replay. No study with students has been run.</span>{" "}
          <span><sup>3</sup> AI checks and questions can be wrong, and a question can give away more than it should. Nothing here has been shown to improve learning.</span>
        </p>

        <div className="sitefoot__legal">
          <p className="sitefoot__copy">Copyright © {SITE_UPDATED.slice(0, 4)} ARIA Research Initiative. All rights reserved.</p>
          <nav className="sitefoot__links" aria-label="Legal">
            <a href="/privacy">Privacy and data</a>
            <a href="/methodology">Methodology</a>
            <a href="mailto:11narensara11@gmail.com">Contact</a>
          </nav>
          <p className="sitefoot__updated">
            Last updated <time dateTime={SITE_UPDATED}>{siteUpdatedLong()}</time>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function Overview() {
  return (
    <section className="why-math section" id="overview">
      <div className="shell">
        <div className="section-intro section-intro--split">
          <div>
            <p className="kicker">Overview</p>
            <h2>The project in six parts.</h2>
          </div>
          <p>
            This page is a summary. Each part below has its own page with the full detail, and the
            ARIA-Pace page carries every number with its source.
          </p>
        </div>
        <div className="why-math-grid overview-grid">
          {overviewCards.map((card, index) => (
            <Reveal key={card.href} delay={index * 0.05}>
              <a className={`why-math-card overview-card${index === 0 ? " overview-card--pace" : ""}`} href={card.href}>
                <span>{card.kicker}</span>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <em className="text-link">
                  {card.cta} <span aria-hidden="true">→</span>
                </em>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PageIntro({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro section">
      <div className="shell">
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        {children ? <p className="hero-lede">{children}</p> : null}
      </div>
    </section>
  );
}

export function SitePage({ children, progress = false, theme }: { children: ReactNode; progress?: boolean; theme?: "dark" }) {
  if (theme === "dark")
    return (
      <div data-theme="dark" className="sys-page">
        <div className="sys-glow sys-glow--fixed" aria-hidden="true" />
        <SitePage progress={progress}>{children}</SitePage>
      </div>
    );
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {progress ? <ScrollProgress /> : null}
      <Navigation />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.22 });
  return <motion.div className="page-progress" style={{ scaleX: progress }} />;
}

export default function AriaExperience() {
  return (
    <SitePage progress>
      <Hero />
      <StudentValue />
      <ConferenceInvitation />
      <ConferenceResearch />
      <Researchers compact />
    </SitePage>
  );
}
