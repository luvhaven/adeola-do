import { useRef } from "react";
import { mailto } from "@/data/copy";
import { profile } from "@/data/profile";
import { rgb } from "@/night/color";
import { clockText } from "@/night/engine";
import { chapters } from "@/night/timeline";
import { useNight } from "./hooks";

/** The bar carries the clock. The clock is also the way to any other hour. */
export default function Header() {
  const bar = useRef<HTMLElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const chrome = useRef({ colour: "", t: 0 });

  useNight(({ n, colors, progress, t }) => {
    const text = clockText(n.clock);
    if (time.current && time.current.textContent !== text) time.current.textContent = text;
    // Take the tone of whatever is directly under the bar.
    let tone = colors[0][0] > 0.585 ? "day" : "night";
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
    // Words on their way out pass behind a strip of plain sky, not behind the clock.
    const p = progress("top");
    let passing = p > 0.72 && p < 1.2;
    for (const stage of document.querySelectorAll(".city-stage, .release-stage, .drill-stage, .morning-stage")) {
      const r = stage.getBoundingClientRect();
      if (r.top < -8 && r.bottom > 0) passing = true;
    }
    el.toggleAttribute("data-passing", passing && !sheet);
    const sky = `rgb(${rgb(colors[0]).map((v) => Math.round(v * 255)).join(", ")})`;
    if (passing) el.style.setProperty("--sky", sky);
    // On phones the browser's own bar takes the colour of the sky it touches.
    if (t - chrome.current.t < 0.2) return;
    const colour = sheet ? (tone === "day" ? "#eef1ee" : "#061820") : sky;
    if (colour !== chrome.current.colour) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colour);
    chrome.current = { colour, t };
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
              <li key={c.id} data-day={c.day || undefined} style={{ background: `linear-gradient(90deg, ${c.band.join(", ")})` }}>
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
