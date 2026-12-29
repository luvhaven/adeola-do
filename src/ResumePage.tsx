import { certifications, experience, profile, skills } from "@/data/profile";

// Single-column, ATS-parseable layout that follows the CV section for section. Print to A4 for a PDF.
const css = `
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #b4cfe0; font-family: "Mona Sans", Arial, sans-serif; color: #0a282c; font-size: 10pt; line-height: 1.42; }
  .page { max-width: 210mm; margin: 24px auto; background: #fff; padding: 16mm 15mm;  }
  h1 { font-size: 30pt; line-height: 1; margin: 0; font-weight: 850; font-stretch: 75%; letter-spacing: -.015em; }
  .head { font-weight: 600; color: #0b5a4a; margin: 4px 0 6px; font-size: 10pt; }
  .contact { color: #40544f; font-size: 9pt; } .contact a { color: inherit; text-decoration: none; }
  h2 { font-size: 11.5pt; font-weight: 800; color: #0b5a4a; border-bottom: 1.5px solid #0a282c; padding-bottom: 3px; margin: 16px 0 8px; }
  p { margin: 0 0 6px; }
  .skill { margin: 0 0 3px; }
  .role { margin-bottom: 11px; }
  .rh { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; break-after: avoid; }
  .rh span:last-child { white-space: nowrap; }
  .rs { color: #40544f; font-style: italic; margin: 1px 0 3px; break-after: avoid; }
  ul { margin: 2px 0 0 16px; padding: 0; } li { margin: 1.5px 0; break-inside: avoid; }
  .edu { display: flex; justify-content: space-between; font-weight: 600; }
  .bar { position: fixed; top: 12px; right: 12px; }
  .bar button { font: inherit; background: #0a282c; color: #fff; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; }
  @media screen and (max-width: 720px) { .page { margin: 0; padding: 64px 18px 40px; } .rh, .edu { flex-direction: column; gap: 0; } }
  @media print { body { background: #fff; line-height: 1.36; } h2 { margin: 13px 0 7px; break-after: avoid; } .page { margin: 0; padding: 0; box-shadow: none; max-width: none; } .bar { display: none; } }
`;

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Resume() {
  return (
    <>
      <style>{css}</style>
      <div className="bar"><button onClick={() => window.print()}>Save as PDF</button></div>
      <div className="page">
        <h1>{profile.name}</h1>
        <div className="head">{profile.headline}</div>
        <div className="contact">
          {profile.location} · Open to Remote &amp; Relocation · {profile.phone} · <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <br />
          <a href={profile.linkedin}>{bare(profile.linkedin)}</a> · <a href={profile.github}>{bare(profile.github)}</a> · Portfolio: <a href={profile.portfolio}>{profile.portfolio}</a>
        </div>

        <h2>Professional summary</h2>
        <p>{profile.summary.join(" ")}</p>

        <h2>Technical skills</h2>
        {skills.map((s) => <p className="skill" key={s.category}><b>{s.category}:</b> {s.line ?? s.items.join(", ")}</p>)}

        <h2>Professional experience</h2>
        {experience.map((r) => (
          <div className="role" key={r.company}>
            <div className="rh"><span>{r.role}{r.team ? `, ${r.team}` : ""}</span><span>{r.period}</span></div>
            <div className="rs">{r.company}, {r.location}</div>
            <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}

        <h2>Certifications</h2>
        <ul>
          {certifications.map((c) => (
            <li key={c.name}>{c.name}{c.name.includes(c.issuer) ? "" : `, ${c.issuer}`} ({c.status === "progress" ? "In Progress" : c.year})</li>
          ))}
        </ul>

        <h2>Education</h2>
        {profile.education.map((e) => (
          <div key={e.degree}>
            <div className="edu"><span>{e.degree}</span><span>{e.period}</span></div>
            <div className="rs">{e.institution}, {e.note}</div>
          </div>
        ))}
      </div>
    </>
  );
}
