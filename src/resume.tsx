import { createRoot } from "react-dom/client";
import { certifications, experience, profile, skills } from "@/data/profile";

// Single-column, ATS-parseable layout that follows the CV section for section. Print to A4 for a PDF.
const css = `
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f2f1ed; font-family: "Inter Tight", Arial, sans-serif; color: #15171c; font-size: 10pt; line-height: 1.42; }
  .page { max-width: 210mm; margin: 24px auto; background: #fff; padding: 16mm 15mm; box-shadow: 0 10px 40px rgb(0 0 0 / .08); }
  h1 { font-size: 24pt; margin: 0; letter-spacing: -.02em; }
  .head { font-weight: 600; color: #3b6b00; margin: 4px 0 6px; font-size: 10pt; }
  .contact { color: #555; font-size: 9pt; } .contact a { color: inherit; text-decoration: none; }
  h2 { font-size: 9pt; text-transform: uppercase; letter-spacing: .14em; color: #3b6b00; border-bottom: 1px solid #ddd; padding-bottom: 3px; margin: 16px 0 8px; }
  p { margin: 0 0 6px; }
  .skill { margin: 0 0 3px; }
  .role { margin-bottom: 11px; }
  .rh { display: flex; justify-content: space-between; gap: 12px; font-weight: 600; break-after: avoid; }
  .rh span:last-child { white-space: nowrap; }
  .rs { color: #555; font-style: italic; margin: 1px 0 3px; break-after: avoid; }
  ul { margin: 2px 0 0 16px; padding: 0; } li { margin: 1.5px 0; break-inside: avoid; }
  .edu { display: flex; justify-content: space-between; font-weight: 600; }
  .bar { position: fixed; top: 12px; right: 12px; }
  .bar button { font: inherit; background: #15171c; color: #fff; border: 0; padding: 8px 14px; border-radius: 99px; cursor: pointer; }
  @media print { body { background: #fff; } .page { margin: 0; padding: 0; box-shadow: none; max-width: none; } .bar { display: none; } }
`;

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function Resume() {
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

createRoot(document.getElementById("root")!).render(<Resume />);
