export default function AuditFigure() {
  return (
    <figure className="sbx__audit">
      <img src="/audit-results.svg" width={900} height={510} loading="lazy"
        alt="Bar charts comparing a speak-on-every-wrong-step baseline with the ARIA-Pace quiet gate on 300 simulated students: hints 2,852 versus 2,399 and estimated tutor tokens 640,276 versus 538,787, each 15.9% fewer." />
      <figcaption>
        <strong>Audit on simulated students.</strong> Across 300 simulated students solving problems from 20 of the 30-problem bank, the quiet gate triggered 15.9% fewer hints than speaking on every wrong step, and 0.8% of wheel-spinning sequences were never helped. For reference, the replay of held-out validation students in ASSISTments 2009-10 logs gave 43.9% fewer hints with 3.4% missed help; the two use different counting and different students. Simulated students, not classroom data: no claim that it improves learning.
      </figcaption>
    </figure>
  );
}
