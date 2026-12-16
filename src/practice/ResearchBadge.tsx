// Same wording everywhere. It states the acceptance only; it makes no claim about learning outcomes.
import "./practice.css";

/* TODO (owner decision, do not resolve in code review): these two strings disagree.
     /pace BibTeX note (src/v2/PacePage.tsx): "Not peer reviewed."
     Site badge (src/practice/ResearchBadge.tsx): "Peer-Reviewed Research: Accepted at AAAI CALE-AI Workshop"
     Pick one wording and update both places. */
export default function ResearchBadge() {
  return <a className="prac__badge" href="/research#paper">Peer-Reviewed Research: Accepted at AAAI CALE-AI Workshop →</a>;
}
