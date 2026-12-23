import { Term } from "../system/Term";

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
        <strong>Audit on simulated students.</strong> Across 300 simulated students solving problems from 20 of the 30-problem bank, the quiet gate triggered 15.9% fewer hints than speaking on every wrong step, and 0.8% of <Term k="wheel-spinning">wheel-spinning</Term> sequences were never helped. For reference, the replay of <Term k="held-out">held-out</Term> validation students in ASSISTments 2009-10 logs gave 43.9% fewer hints with 3.4% missed help; the two use different counting and different students. Simulated students, not classroom data: no claim that it improves learning.
      </figcaption>
      {/* The three headline reductions side by side, so the 15.9%, 43.9% and 52% are not read as one result. Figures as stated
          elsewhere on the site: audit (this figure), validation replay (/pace robustness), locked test (/pace results). */}
      <div className="sbx__compare-wrap" tabIndex={0} role="region" aria-labelledby="sbx-compare-cap">
        <table className="sbx__compare">
          <caption id="sbx-compare-cap">Three results, three setups</caption>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Measure</span></th>
              <th scope="col">Simulated-student audit</th>
              <th scope="col">Validation replay</th>
              <th scope="col">Locked test</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Students</th><td>300 simulated students, problems from 20 of the 30-problem bank</td><td>Held-out validation students, ASSISTments 2009–10 logs</td><td>597 test students, ASSISTments 2009–10 logs, run once</td></tr>
            <tr><th scope="row">Risk model</th><td>—</td><td>Pooled <Term k="bkt">BKT</Term>, as in the live demo</td><td>Per-skill BKT, the evaluated policy</td></tr>
            <tr><th scope="row">What is counted</th><td>Every hint triggered</td><td>First hint in each skill sequence</td><td>First hint in each skill sequence</td></tr>
            <tr><th scope="row">Fewer hints than speaking on every wrong step</th><td>15.9% (18.5% counted per sequence)</td><td>43.9% [40.6%, 47.0%]</td><td>52%</td></tr>
            <tr><th scope="row">Stuck sequences never helped</th><td>0.8%</td><td>3.4%</td><td>3.7% (19 of 518)</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
  );
}
