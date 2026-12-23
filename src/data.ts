export interface Metric {
  eyebrow: string;
  value: string;
  label: string;
  description: string;
  /** Key numbers pulled out of the description as small chips (same figures as the description). */
  chips?: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  school: string;
  location: string;
}

// Every value here traces to a file in the aria.kls repository. Do not add a
// count that cannot be pointed to.
export const metrics: Metric[] = [
  {
    eyebrow: "Timing model · held-out test",
    value: "52%",
    label: "Fewer interruptions",
    chips: ["3.7% missed help", "19 of 518 stuck sequences", "597 test students"],
    description:
      "Under the quiet cost setting and the 3-correct-in-a-row mastery definition, ARIA-Pace hinted 52% fewer skill sequences than helping after every wrong step, and missed help in 3.7% of stuck sequences (19 of 518; 95% CI 2.2–5.3%).",
  },
  {
    eyebrow: "Real students in the data",
    value: "4,163",
    chips: ["4,217 in the dataset", "No new data collected"],
    label: "Students in the training, validation and test splits",
    description:
      "The public dataset has 4,217 students; 4,163 of them are in the splits used to train and test the model. The logs are public and de-identified. We did not collect any student data ourselves. We also ran a cross-dataset test, but its results will remain unpublished until the dataset terms are confirmed.",
  },
  {
    // Export version: no export log or manifest records which ~/aria commit src/study/problems.json came from.
    // problems.json was last written in ariawebsite commit f0b24d9 (2026-12-02 19:34 -0500). In ~/aria,
    // data/demo_problems.json, agent/demo_bank.py and agent/math_check.py were last changed in 4aaf137 (2026-10-23)
    // and are clean in the working tree. On 2026-12-15, re-running the export logic in memory from that tree
    // reproduced the committed problems.json exactly (30 problems, 8 featured).
    // TODO: the counts in this description and on /methodology and /about are wrong for that tree: SymPy re-derives
    // 20 expression answers (check op) and computes 7 solve problems' roots with solveset (27 of 30, including all 8
    // featured); only 3 restricted-domain trig problems use authored roots, verified by substitution. Owner to approve
    // changing "20 of 30" before it is edited.
    eyebrow: "Demo problem bank",
    value: "30",
    label: "Problems with answers re-derived in code",
    description:
      "The problem bank covers algebra, trigonometry, and calculus. SymPy checks every answer at export time, in the ~/aria build pipeline (re-deriving 20 of the 30 from the problem itself), and any problem that fails stops the export. On /practice the answers are checked with a small parser and numeric comparison; no symbolic engine runs there.",
  },
  {
    eyebrow: "Classroom evidence",
    value: "Not yet",
    label: "Learning results",
    description:
      "No study with students has been run, so we are not claiming that ARIA improves learning, retention, transfer, or outcomes for any group of learners.",
  },
];

export const team: TeamMember[] = [
  {
    name: "Naren Saravanan",
    role: "Student Researcher",
    school: "Senior, Marvin Ridge High School",
    location: "Waxhaw, North Carolina",
  },
  {
    name: "Karthik Malireddy",
    role: "Student Researcher",
    school: "Senior, Marvin Ridge High School",
    location: "Waxhaw, North Carolina",
  },
];
