import { createRoot } from "react-dom/client";
import { capabilities, certifications, experience, profile, skillTiers } from "@/data/profile";

// Single-column, ATS-parseable layout. Print to A4 for the PDF.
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
  .role { margin-bottom: 11px; break-inside: avoid; }
  .rh { display: flex; justify-content: space-between; font-weight: 600; }
  .rs { color: #555; font-style: italic; margin: 1px 0 3px; }
  ul { margin: 2px 0 0 16px; padding: 0; } li { margin: 1.5px 0; }
  .tech { color: #555; font-size: 9pt; margin-top: 3px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 18px; }
  .bar { position: fixed; top: 12px; right: 12px; }
  .bar button { font: inherit; background: #15171c; color: #fff; border: 0; padding: 8px 14px; border-radius: 99px; cursor: pointer; }
  @media print { body { background: #fff; } .page { margin: 0; padding: 0; box-shadow: none; max-width: none; } .bar { display: none; } }
`;

function Resume() {
  return (
    <>
      <style>{css}</style>
      <div className="bar"><button onClick={() => window.print()}>Save as PDF</button></div>
      <div className="page">
        <h1>{profile.name}</h1>
        <div className="head">{profile.headline}</div>
        <div className="contact">
          {profile.location} · Open to remote &amp; international roles · <a href={`mailto:${profile.email}`}>{profile.email}</a> · {profile.phone} ·{" "}
          <a href={profile.linkedin}>linkedin.com/in/adeoladaniel-oriazowan</a> · <a href={profile.github}>github.com/ayanfe5</a>
        </div>

        <h2>Profile</h2>
        {profile.summary.map((s) => <p key={s}>{s}</p>)}
        <p>Targeting Senior DevOps Engineer, Platform Engineer, Site Reliability Engineer, Cloud Infrastructure Engineer and DevSecOps roles where reliability, security, automation and engineering excellence intersect.</p>

        <h2>Core competencies</h2>
        <div className="grid">
          {capabilities.map((c) => <div key={c.key}><b>{c.title}:</b> {c.tags.join(", ")}</div>)}
        </div>

        <h2>Professional experience</h2>
        {experience.map((r) => (
          <div className="role" key={r.company}>
            <div className="rh"><span>{r.role} — {r.company}</span><span>{r.period}</span></div>
            <div className="rs">{r.scope}</div>
            <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <div className="tech"><b>Environment:</b> {r.stack.join(", ")}</div>
          </div>
        ))}

        <h2>Technical skills</h2>
        {skillTiers.map((t) => <p key={t.tier}><b>{t.note}:</b> {t.skills.join(", ")}</p>)}

        <h2>Certifications &amp; training</h2>
        <ul>
          {certifications.map((c) => (
            <li key={c.name}>{c.name} — {c.issuer}, {c.year}{c.status === "progress" ? " (in progress)" : ""}</li>
          ))}
        </ul>

        <h2>Education</h2>
        <ul>{profile.education.map((e) => <li key={e.degree}><b>{e.degree}</b> — {e.institution}, {e.period}</li>)}</ul>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Resume />);
