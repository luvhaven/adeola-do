import { useRef } from "react";
import { city } from "@/data/copy";
import { clamp } from "@/night/color";
import { reducedMotion } from "@/night/engine";
import { useNight } from "@/ui/hooks";

const words = city.statement.split(" ");

/** The sentence comes on the way the city does, one light at a time. */
export default function City() {
  const line = useRef<HTMLParagraphElement>(null);
  const shown = useRef(-1);

  useNight(({ progress }) => {
    const el = line.current;
    if (!el) return;
    const p = progress("city");
    const lit = reducedMotion() ? words.length : Math.round(clamp((p + 0.22) / 0.72) * words.length);
    if (lit === shown.current) return;
    shown.current = lit;
    [...el.children].forEach((w, i) => w.toggleAttribute("data-off", i >= lit));
  });

  return (
    <section id="city" className="city" aria-label="The platform">
      <div className="city-stage">
        <p className="city-line" ref={line}>{words.map((w, i) => <span key={i}>{w} </span>)}</p>
        <p className="city-more">
          That’s 30+ subsidiaries, including Kolomoni MFB and Ercaspay, running on AWS, GCP, DigitalOcean and Akamai Cloud. I lead platform engineering for all of it.
        </p>
      </div>
    </section>
  );
}
