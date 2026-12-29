import { tonight } from "@/data/copy";
import { certifications, experience, profile, type Role } from "@/data/profile";
import { useSeen } from "@/ui/hooks";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FIRST = 2017;
/** When the site was built, in years. Fixed at build time so the page and its prerendered HTML agree. */
declare const __BUILT__: number;
const LAST = Math.floor(__BUILT__) + 1;

/** "Apr 2024 – May 2025" as a start and a length, both as shares of the chart. */
function span(period: string) {
  const [from, to] = period.split("–").map((s) => s.trim());
  const at = (s: string) => (s === "Present" ? __BUILT__ : Number(s.slice(-4)) + MONTHS.indexOf(s.slice(0, 3)) / 12);
  const share = (y: number) => ((y - FIRST) / (LAST - FIRST)) * 100;
  return { "--from": `${share(at(from)).toFixed(2)}%`, "--long": `${(share(at(to)) - share(at(from))).toFixed(2)}%` } as React.CSSProperties;
}

const short = (company: string) => company.replace(/ \(.*| Development.*| Technical.*/, "");

function Shift({ r, on }: { r: Role; on: boolean }) {
  return (
    <details className="shift" data-on={on || undefined} open={on}>
      <summary>
        <span className="shift-name">{short(r.company)}</span>
        <span className="shift-role">{r.role}</span>
        <span className="shift-track" aria-hidden="true"><i style={span(r.period)}>{on && <b>On now</b>}</i></span>
        <span className="shift-when">{r.period}</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v16M2 10h16" stroke="currentColor" strokeWidth="2.5" /></svg>
      </summary>
      <div className="shift-body">
        <p className="shift-meta">{r.company}<br />{r.location}</p>
        {on ? (
          <div>
            <div className="shift-lead">{tonight.map((t) => <p key={t}>{t}</p>)}</div>
            <details className="more">
              <summary>Everything I do there</summary>
              <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
          </div>
        ) : <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>}
      </div>
    </details>
  );
}

/** The CV as a duty rota: every bar is drawn to the dates. */
export default function Roster() {
  const [head, chart, papers] = [useSeen<HTMLHeadingElement>(), useSeen<HTMLDivElement>(), useSeen<HTMLUListElement>()];
  return (
    <section id="work" className="sheet roster" data-ground="day" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="display lines" ref={head}><span><i>Who’s on</i></span> <span><i>tonight?</i></span></h2>

        <div className="rota" ref={chart} style={{ "--years": LAST - FIRST } as React.CSSProperties}>
          <div className="rota-years" aria-hidden="true">
            {Array.from({ length: LAST - FIRST }, (_, i) => <span key={i}>{FIRST + i}</span>)}
          </div>
          {experience.map((r, i) => <Shift key={r.company} r={r} on={i === 0} />)}
        </div>

        <h3 className="roster-sub">Certifications and degree</h3>
        <ul className="papers" ref={papers}>
          {certifications.map((c) => (
            <li key={c.name} data-open={c.status === "progress" || undefined}>
              <b>{c.status === "progress" ? "Next" : c.year}</b>
              <span>{c.name.replace(" –", "\u00a0–")}</span>
              <small>{c.status === "progress" ? "In progress" : c.name.includes(c.issuer) ? "Certified" : c.issuer}</small>
            </li>
          ))}
          {profile.education.map((e) => (
            <li key={e.degree}><b>{e.period.slice(-4)}</b><span>{e.degree}</span><small>{e.institution}</small></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
