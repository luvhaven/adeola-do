import { useEffect, useRef, useState } from "react";
import { drill } from "@/data/copy";
import { live } from "@/night/engine";
import { useNight } from "@/ui/hooks";

const SHOUT = [..."UP NEPA!"];

/** 03:12. The visitor's answers put the city's lights back on. */
export default function Drill() {
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const goal = step === 0 ? 0 : step === 1 ? 0.16 : 1;

  // Lights ease toward the goal, with a stutter as the supply comes back.
  useNight(({ dt }) => {
    const gap = goal - live.drillPower;
    live.drillPower = Math.abs(gap) < 0.002 ? goal : live.drillPower + gap * Math.min(1, dt * (gap > 0 ? 1.5 : 6));
    live.flicker = gap > 0.04 && goal === 1 ? Math.min(0.9, gap * 1.4) : step === 1 ? 0.35 : 0;
    const clock = step >= 2 ? 19 : step === 1 ? 6 : 0;
    live.drillClock += (clock - live.drillClock) * Math.min(1, dt * 3);
  });

  useEffect(() => () => { live.drillPower = 0; live.flicker = 0; live.drillClock = 0; }, []);

  const go = (n: number) => {
    setStep(n);
    setTried([]);
    setReply("");
    // Buttons are replaced between steps; keep keyboard focus in the panel.
    panel.current?.focus({ preventScroll: true });
  };

  const pick = (label: string, answer?: string) => {
    if (!answer) return go(step + 1);
    setTried((t) => [...t, label]);
    setReply(answer);
  };

  const s = drill[step];
  const restored = step >= 2;

  return (
    <section id="drill" className="drill" data-restored={restored || undefined} aria-labelledby="drill-title">
      <div className="drill-stage">
        <div className="drill-panel" ref={panel} tabIndex={-1}>
          <h2 id="drill-title" className="display">
            {restored ? (
              <span className="shout" aria-label="Up NEPA!">{SHOUT.map((c, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${0.5 + i * 0.05}s` }}>{c === " " ? "\u00a0" : c}</span>)}</span>
            ) : "Everything just went dark."}
          </h2>
          {step === 2 && <p className="shout-note">It’s what all of Lagos shouts when the power comes back.</p>}

          {s ? (
            <div className="drill-body" key={step}>
              <p>{s.say} <strong>{s.ask}</strong></p>
              <div className="choices">
                {s.choices.map((c) => (
                  <button key={c.label} className="choice" disabled={tried.includes(c.label)} onClick={() => pick(c.label, c.reply)}>{c.label}</button>
                ))}
              </div>
              <p className="drill-reply" role="status">{reply}</p>
              {step < 2 && <button className="link" onClick={() => go(2)}>Let Adeola handle it</button>}
            </div>
          ) : (
            <div className="drill-body" key="done">
              <p>
                <strong>Good call. That’s the part I care about most.</strong> The cause gets written up. Postgres gets a connection pooler, the autoscaler gets a limit the database can live with, an alert fires before connections run out, and there’s a runbook for whoever’s on next.
              </p>
              <div className="actions">
                <a className="btn" href="#fit">See if I fit your role</a>
                <button className="link" onClick={() => go(0)}>Cut the power again</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
