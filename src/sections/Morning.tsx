import { useEffect, useState } from "react";
import { mailto } from "@/data/copy";
import { profile } from "@/data/profile";
import { useCopy } from "@/ui/hooks";

const LAGOS = 60; // minutes ahead of UTC, all year

function gap() {
  const ahead = Math.round((LAGOS + new Date().getTimezoneOffset()) / 30) / 2; // hours Lagos is ahead of the visitor
  if (ahead === 0) return "the same as where you are.";
  const n = Math.abs(ahead);
  const where = `${n === 1 ? "an hour" : `${n} hours`} ${ahead > 0 ? "ahead of" : "behind"} you.`;
  const shared = 9 - n;
  return shared >= 2 ? `${where} Working nine to six, we’d overlap for ${shared} hours a day.` : where;
}

function Lagos() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
    const set = () => setNow(`It’s really ${f.format(new Date())} in Lagos, ${gap()}`);
    set();
    const id = setInterval(set, 15_000);
    return () => clearInterval(id);
  }, []);
  return <p className="lagos">{now || "Lagos is on UTC+1 all year."}</p>;
}

export default function Morning() {
  const [state, copy] = useCopy(profile.email);
  return (
    <section id="contact" className="morning" aria-labelledby="contact-title">
      <div className="morning-stage">
        <h2 id="contact-title" className="display">Good morning. <span>Nothing happened.</span></h2>
        <div className="morning-ask">
          <p>That’s the job. If you’d like more mornings like this one, I’m open to senior DevOps, platform and SRE roles, remote or with relocation.</p>
          <div className="actions">
            <a className="btn btn-big" href={mailto}>Email me about a role</a>
            {state === "failed"
              ? <p role="status">Couldn’t copy. It’s <b className="email">{profile.email}</b></p>
              : <button className="link" onClick={copy} aria-live="polite">{state === "copied" ? "Copied" : `Copy ${profile.email}`}</button>}
          </div>
          <Lagos />
        </div>
        <footer className="foot">
          <span>{profile.name}</span>
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
          <a href={profile.resumePdf} download>Résumé (PDF)</a>
          <a href="/resume.html">Résumé (web)</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        </footer>
      </div>
    </section>
  );
}
