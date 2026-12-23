"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { JOIN_UNAVAILABLE } from "./availability";
import { useAvailable } from "./useAvailable";

type Status = "idle" | "sending" | "done" | "error";

export default function JoinForm() {
  const loadedAt = useRef(performance.now());
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const available = useAvailable("/api/join");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // After a reply, keyboard and screen-reader focus goes where the news is: the first field the server rejected, or the
  // thank-you note that replaces the form (the pressed button is gone).
  useEffect(() => {
    if (status === "done") doneRef.current?.focus();
    else if (status === "error") formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const v = new FormData(form);
    setStatus("sending");
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: v.get("firstName"),
          lastName: v.get("lastName"),
          affiliation: v.get("affiliation"),
          email: v.get("email"),
          interest: v.get("interest"),
          role: v.get("role"),
          consent: v.get("consent") === "on",
          hp: v.get("hp"),
          elapsedMs: Math.round(performance.now() - loadedAt.current),
          source: new URLSearchParams(window.location.search).get("source") ?? "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("done");
        form.reset();
        return;
      }
      setFields(data.fields ?? {});
      setError(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setError("Could not reach the server. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return <div className="email-preview focus-target" role="status" tabIndex={-1} ref={doneRef}><h3>Thank you for your interest.</h3><p>We have your details and will be in touch when there is something to share.</p></div>;
  }
  const bad = (k: string) => (fields[k] ? true : undefined);
  const err = (k: string) => fields[k] && <small role="alert">{fields[k]}</small>;
  return (
    <div className="participation-form">
      <form onSubmit={submit} noValidate={false} ref={formRef}>
        {!available && <p role="alert">{JOIN_UNAVAILABLE}</p>}
        <div className="field-grid">
          <label>First name<input name="firstName" aria-invalid={bad("firstName")} autoComplete="given-name" maxLength={80} required />{err("firstName")}</label>
          <label>Last name<input name="lastName" aria-invalid={bad("lastName")} autoComplete="family-name" maxLength={80} required />{err("lastName")}</label>
          <label>School or organization<input name="affiliation" aria-invalid={bad("affiliation")} autoComplete="organization" maxLength={160} required />{err("affiliation")}</label>
          <label>Email<input name="email" aria-invalid={bad("email")} type="email" autoComplete="email" maxLength={254} required />{err("email")}</label>
          <label>I am a<select name="role" aria-invalid={bad("role")} defaultValue=""><option value="">Prefer not to say</option><option>Teacher</option><option>Researcher</option><option>Student</option><option>Parent</option><option>Other</option></select>{err("role")}</label>
        </div>
        <label>What interests you about ARIA?<textarea name="interest" aria-invalid={bad("interest")} rows={4} maxLength={400} required />{err("interest")}</label>
        <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
          <label>Leave this field empty<input name="hp" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore /></label>
        </div>
        <label><input name="consent" aria-invalid={bad("consent")} type="checkbox" required /> I agree that ARIA may store these details to contact me about the project. <a href="/privacy">Privacy and data</a>{err("consent")}</label>
        <p>Please do not include student names, records, or medical information.</p>
        {error && <p role="alert">{error}</p>}
        <button className="btn btn--ink" type="submit" disabled={!available || status === "sending"}>{status === "sending" ? "Sending…" : "Join ARIA"} <span aria-hidden="true">→</span></button>
      </form>
    </div>
  );
}
