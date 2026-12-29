import { useRef } from "react";
import { mailto } from "@/data/copy";
import { profile } from "@/data/profile";
import { clockText } from "@/night/engine";
import { chapters } from "@/night/timeline";
import { useNight } from "./hooks";

/** The bar carries the clock. The clock is also the way to any other hour. */
export default function Header() {
  const bar = useRef<HTMLElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useNight(({ n, daylight }) => {
    const text = clockText(n.clock);
    if (time.current && time.current.textContent !== text) time.current.textContent = text;
    // Take the tone of whatever is directly under the bar.
    let tone = daylight ? "day" : "night";
    let sheet = false;
    for (const el of document.querySelectorAll<HTMLElement>("[data-ground]")) {
      const r = el.getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) { tone = el.dataset.ground!; sheet = true; }
    }
    if (n.drill > 0.6 && n.power < 0.5) tone = "alarm";
    const el = bar.current;
    if (!el) return;
    if (el.dataset.tone !== tone) el.dataset.tone = tone;
    el.toggleAttribute("data-sheet", sheet);
  });

  const close = () => dialog.current?.close();

  return (
    <>
      <header className="bar" ref={bar} data-tone="day">
        <a className="bar-name" href="#top"><span className="wide">{profile.name}</span><span className="narrow">Adeola D-O</span></a>
        <button className="bar-clock" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" aria-label="Jump to another hour of the night">
          <span ref={time} className="bar-time">18:42</span>
          <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
        <nav className="bar-links" aria-label="Main">
          <a href="#work">Work</a>
          <a href="#fit">Fit check</a>
          <a href={profile.resumePdf} download>Résumé</a>
          <a className="btn btn-small" href={mailto}>Email me</a>
        </nav>
      </header>

      <dialog className="hours" ref={dialog} aria-label="The night, hour by hour" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="hours-in">
          <div className="hours-top">
            <p>The night, hour by hour</p>
            <button onClick={close} className="link">Close</button>
          </div>
          <ol>
            {chapters.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} onClick={close}>
                  <span className="hours-time">{c.time}</span>
                  <span className="hours-name">{c.name}</span>
                  <span className="hours-note">{c.note}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="hours-end">
            <a href={mailto}>Email me</a>
            <a href={profile.resumePdf} download>Résumé (PDF)</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </dialog>
    </>
  );
}
