import { useEffect, useRef } from "react";
import { stops } from "@/data/copy";
import { clamp } from "@/night/color";
import { live, reducedMotion } from "@/night/engine";
import Danfo from "@/ui/Danfo";
import { useNight } from "@/ui/hooks";

export default function Release() {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const prev = useRef(0);

  // Without the ride the signs scroll like any other text, so the bar needs its own ground above them.
  useEffect(() => { if (reducedMotion()) stage.current!.dataset.ground = "night"; }, []);

  useNight(({ progress, vw, dt }) => {
    const s = stage.current;
    const t = track.current;
    if (!s || !t || reducedMotion()) return;
    const p = progress("release");
    if (p < -0.6 || p > 1.4) return;
    // The camera rides along the viaduct at the same pace, so the boards stand on the road.
    live.route = t.scrollWidth - vw;
    const x = clamp(p) * live.route;
    const speed = clamp(Math.abs(x - prev.current) / Math.max(dt, 0.001) / 1400);
    prev.current = x;
    s.style.setProperty("--x", `${-x.toFixed(1)}px`);
    s.style.setProperty("--roll", `${(x * 0.9).toFixed(1)}deg`);
    s.style.setProperty("--speed", speed.toFixed(2));
  });

  return (
    <section id="release" className="release" aria-labelledby="release-title">
      <div className="release-stage" ref={stage}>
        <div className="route" ref={track}>
          <div className="route-head">
            <h2 id="release-title" className="display">The last bus leaves at ten.</h2>
            <p>A release should run like a good bus route: the same stops in the same order, and nobody jumps off early.</p>
          </div>
          <ol className="stops">
            {stops.map((s) => (
              <li key={s.name} className="stop">
                <div className="board">
                  <h3>{s.name}</h3>
                  <p>{s.body}</p>
                  <p className="board-tools">{s.tools}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="road" aria-hidden="true"><i /></div>
        <div className="bus"><Danfo /></div>
      </div>
    </section>
  );
}
