import { useMemo, useRef, useState } from "react";
import { sampleSpec } from "@/data/copy";
import { profile } from "@/data/profile";
import { floors, match, type Match } from "@/lib/match";
import { useSeen } from "@/ui/hooks";

const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);

function letter(m: Match) {
  const lines = ["Hi Adeola,", "", "I’m hiring for [role] at [company].", ""];
  if (m.lit.length) lines.push(`Your site’s fit check says we line up on ${list(m.lit)}.`);
  if (m.missing.length) lines.push(`We also use ${list(m.missing)}, which I’d like to ask you about.`);
  lines.push("", "Do you have time for a call this week?");
  return `mailto:${profile.email}?subject=${encodeURIComponent("A role that fits")}&body=${encodeURIComponent(lines.join("\r\n"))}`;
}

/** Paste a job spec; the windows for matching tools light up. Everything runs in the page. */
export default function Fit() {
  const [spec, setSpec] = useState("");
  const [result, setResult] = useState<Match | null>(null);
  const [empty, setEmpty] = useState(false);
  const out = useRef<HTMLDivElement>(null);
  const head = useSeen<HTMLHeadingElement>();
  const lit = useMemo(() => new Set(result?.lit), [result]);

  const run = (text: string) => {
    setEmpty(!text.trim());
    if (!text.trim()) return setResult(null);
    setResult(match(text));
    // On small screens the result is below the fold of the form.
    requestAnimationFrame(() => {
      const r = out.current?.getBoundingClientRect();
      if (r && r.top > innerHeight * 0.85) out.current!.scrollIntoView({ block: "center" });
    });
  };

  const total = result ? result.lit.length + result.missing.length : 0;
  let order = 0;

  return (
    <section id="fit" className="sheet fit" data-ground="night" aria-labelledby="fit-title">
      <div className="wrap fit-grid">
        <div className="fit-side">
          <h2 id="fit-title" className="display lines" ref={head}><span><i>Hold your</i></span> <span><i>job spec up</i></span> <span><i>to the light.</i></span></h2>
          <p>Paste it in. A window lights up for every tool you ask for that I work with. Common ones that aren’t on my CV get listed too.</p>

          <form onSubmit={(e) => { e.preventDefault(); run(spec); }}>
            <label htmlFor="spec">Job description</label>
            <textarea id="spec" rows={6} value={spec} onChange={(e) => { setSpec(e.target.value); setEmpty(false); }} aria-describedby="spec-note" placeholder="Paste the whole thing, benefits and all" />
            <p id="spec-note" className="fit-note">{empty ? "There’s nothing to check yet. Paste a job description first." : "It’s checked in your browser. Nothing is sent anywhere."}</p>
            <div className="actions">
              <button className="btn" type="submit">Check the fit</button>
              <button className="link" type="button" onClick={() => { setSpec(sampleSpec); run(sampleSpec); }}>Try a sample spec</button>
            </div>
          </form>

          <div ref={out} className="fit-out" role="status">
            {result && (total === 0 ? (
              <p>I didn’t recognise any tools in that text. Try pasting the requirements section.</p>
            ) : (
              <>
                <p className="fit-score"><b>{result.lit.length} of {total}</b> {total === 1 ? "skill" : "skills"} I recognised in your spec {result.lit.length === 1 ? "is one" : "are ones"} I have.</p>
                {result.years !== null && <p>You ask for {result.years}+ years. I have 6+ in cloud and platform engineering{result.years > 6 ? ", so let’s talk about that" : ""}.</p>}
                {result.used.length > 0 && <ul>{result.used.map((u) => <li key={u.company}><b>{u.company}:</b> {u.tools.join(", ")}</li>)}</ul>}
                {result.missing.length > 0 && <p>Not on my CV: {list(result.missing)}.</p>}
                <p className="fit-aside">Anything I didn’t recognise isn’t counted.</p>
                {result.lit.length > 0 && <a className="btn" href={letter(result)}>Email me about this role</a>}
              </>
            ))}
          </div>
        </div>

        <div className="tower" data-checked={result ? "" : undefined}>
          <div className="tower-roof" aria-hidden="true"><i /><i /><b /></div>
          <div className="tower-body">
            {floors.map((f) => (
              <div className="floor" key={f.category}>
                <h3>{f.category}</h3>
                <ul>
                  {f.items.map((t) => {
                    const on = lit.has(t);
                    return <li key={t} data-lit={on || undefined} style={on ? { transitionDelay: `${order++ * 55}ms` } : undefined}>{t}</li>;
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
