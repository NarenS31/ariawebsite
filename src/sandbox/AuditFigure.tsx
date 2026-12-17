export default function AuditFigure() {
  return (
    <figure className="sbx__audit">
      {/* Phones and narrow tablets get the same chart stacked into one column, drawn close to 1:1 so no label is under 12px. */}
      <picture>
        <source media="(max-width: 60rem)" srcSet="/audit-results-narrow.svg" width={300} height={1013} />
        <img src="/audit-results.svg" width={900} height={552} loading="lazy"
        alt="Bar charts comparing a speak-on-every-wrong-step baseline with the ARIA-Pace quiet gate on 300 simulated students: hints 2,852 versus 2,399 and estimated tutor tokens 640,276 versus 538,787, each 15.9% fewer." />
      </picture>
      <figcaption>
        <strong>Audit on simulated students.</strong> Across 300 simulated students solving problems from 20 of the 30-problem bank, the quiet gate triggered 15.9% fewer hints than speaking on every wrong step, and 0.8% of wheel-spinning sequences were never helped. For reference, the replay of held-out validation students in ASSISTments 2009-10 logs gave 43.9% fewer hints with 3.4% missed help; the two use different counting and different students. Simulated students, not classroom data: no claim that it improves learning.
      </figcaption>
    </figure>
  );
}
