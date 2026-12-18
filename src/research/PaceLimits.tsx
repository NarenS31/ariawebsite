/** The ARIA-Pace limitations, shared by /pace (section 8) and the /research overview so both say exactly the same thing. */
export function PaceLimitItems() {
  return (
    <>
      <li>
        <b>Offline replay.</b> The logs contain no tutor interventions, so nothing here shows how students respond to being helped or interrupted.
      </li>
      <li>
        <b>&ldquo;Unnecessary&rdquo; is a stand-in.</b> It means the sequence was later mastered within 10 tries without logged help. A student may have mastered because of unlogged help, and earlier help might have changed the outcome.
      </li>
      <li>
        <b>Holding back only helps under an assumption the logs can&rsquo;t test.</b> In a simulation, holding back hints only paid off if students rarely give up after an error without help (below about a 9% chance). The logs can&rsquo;t tell us which is true; that needs the planned trial.
      </li>
      <li>
        <b>The data are from 2009–10.</b> One public dataset from one platform and one student-level split, with no external replication.
      </li>
      <li>
        <b>The demo uses pooled parameters</b>, so it approximates the evaluated policy rather than reproducing it.
      </li>
      <li>
        <b>No classroom evidence yet.</b> We make no claim that ARIA improves learning, and the three settings are cost settings, not groups of students. No clinical or demographic claim is made.
      </li>
    </>
  );
}
