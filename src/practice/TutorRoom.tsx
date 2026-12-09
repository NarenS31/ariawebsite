"use client";

import { useState } from "react";
import "./practice.css";
import ResearchBadge from "./ResearchBadge";
import { cleanProblems, MAX_PROBLEMS, newRoomCode, roomUrl } from "./room";

export default function TutorRoom() {
  const [text, setText] = useState(""), [paste, setPaste] = useState(true);
  const [link, setLink] = useState(""), [code, setCode] = useState(""), [status, setStatus] = useState("");
  const count = cleanProblems(text.split("\n")).length;

  async function create() {
    const c = newRoomCode();
    const problems = cleanProblems(text.split("\n"));
    const url = roomUrl(window.location.origin, c, problems.length ? { problems, allowPaste: paste } : null);
    setCode(c); setLink(url);
    await copy(url);
  }
  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setStatus("Link copied."); } catch { setStatus("Select the link and copy it."); }
  }

  return (
    <div className="prac">
      <ResearchBadge />
      <p className="prac__eyebrow">For tutors · free · no accounts</p>
      <h1>Send your student a practice room.</h1>
      <p>They open the link and start working. The tutor in the room is built to ask a question, or stay quiet, rather than hand over the step. At the end they can paste you a short receipt.</p>
      <label htmlFor="list">Your problems, one per line (optional, up to {MAX_PROBLEMS}). Leave empty and students paste their own.</label>
      <textarea id="list" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Solve for x: 3(x - 4) = 2x + 5\nDifferentiate x^2 sin(x)"} />
      {count > 0 && <label className="prac__check"><input type="checkbox" checked={paste} onChange={(e) => setPaste(e.target.checked)} /> Students may also paste their own problems</label>}
      <button className="prac__primary" onClick={create}>Create room link</button>
      {link && (
        <section className="prac__receipt" aria-live="polite">
          <p>Room <b>{code}</b>. {status}</p>
          <input readOnly value={link} aria-label="Room link" onFocus={(e) => e.target.select()} />
          <div className="prac__row"><button onClick={() => copy(link)}>Copy link</button><a href={link}>Open the room</a></div>
        </section>
      )}
      <footer className="prac__fine">
        <p>Rooms are not stored: the code only labels the receipt, and your problem list is carried inside the link itself, so anyone with the link can read it. There is no live view of the student, and receipts are self-reported. Nothing here has been shown to improve learning.</p>
      </footer>
    </div>
  );
}
