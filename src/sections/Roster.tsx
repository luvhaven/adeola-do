import { tonight } from "@/data/copy";
import { certifications, experience, profile } from "@/data/profile";

const [now, ...before] = experience;

const years = (period: string) => {
  const y = period.match(/\d{4}/g) ?? [];
  return y[0] === y[1] ? y[0] : `${y[0]} – ${y[1]?.slice(2)}`;
};

export default function Roster() {
  return (
    <section id="work" className="sheet roster" data-ground="day" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="display">Who’s on tonight?</h2>

        <article className="now">
          <div className="now-who">
            <h3>{now.role}</h3>
            <p className="now-where">{now.company}</p>
            <p>{now.period}, {now.location.split(",")[0]}</p>
          </div>
          <div className="now-what">
            {tonight.map((t) => <p key={t}>{t}</p>)}
            <details className="more">
              <summary>Everything I do there</summary>
              <ul>{now.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
          </div>
        </article>

        <h3 className="roster-sub">Earlier shifts</h3>
        <div className="shifts">
          {before.map((r) => (
            <details key={r.company} className="shift">
              <summary>
                <span className="shift-years">{years(r.period)}</span>
                <span className="shift-name">{r.company}</span>
                <span className="shift-role">{r.role}</span>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v16M2 10h16" stroke="currentColor" strokeWidth="3" /></svg>
              </summary>
              <div className="shift-body">
                <p className="shift-meta">{r.period}<br />{r.location}</p>
                <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </details>
          ))}
        </div>

        <div className="papers">
          <h3 className="roster-sub">Particulars</h3>
          <ul>
            {certifications.map((c) => (
              <li key={c.name}>
                <span>{c.name}</span>
                <span>{c.name.includes(c.issuer) ? "" : `${c.issuer}, `}{c.year.toLowerCase()}</span>
              </li>
            ))}
            {profile.education.map((e) => (
              <li key={e.degree}><span>{e.degree}, {e.institution}</span><span>{e.period}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
