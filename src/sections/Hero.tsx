import { useRef } from "react";
import { mailto } from "@/data/copy";
import { profile } from "@/data/profile";
import { clamp, smooth } from "@/night/color";
import { useNight } from "@/ui/hooks";
import avif888 from "@/assets/portrait-888.avif";
import webp888 from "@/assets/portrait-888.webp";
import avif600 from "@/assets/portrait-600.avif";
import webp600 from "@/assets/portrait-600.webp";

export default function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useNight(({ progress }) => {
    const p = progress("top");
    if (p > 1.6 || !stage.current) return;
    // The night tint is cut to the portrait's outline. Nobody needs that file until dusk.
    if (p > 0.01 && shade.current && !shade.current.style.maskImage) shade.current.style.maskImage = `url(${webp600})`;
    const s = stage.current.style;
    s.setProperty("--dusk", smooth(clamp((p - 0.2) / 0.4)).toFixed(3));
    s.setProperty("--intro", smooth(clamp((p - 0.1) / 0.2)).toFixed(3));
    s.setProperty("--leave", smooth(clamp((p - 0.7) / 0.3)).toFixed(3));
  });

  return (
    <section id="top" className="hero">
      <div className="hero-stage" ref={stage}>
        <h1 className="hero-title">
          <span className="t1 l">Go to</span> <span className="t1 r">bed.</span> <br /><span className="t2 l">I’ve got</span> <span className="t2 r">production.</span>
        </h1>
        <div className="hero-figure">
          <picture>
            <source type="image/avif" srcSet={`${avif600} 600w, ${avif888} 888w`} sizes="(max-width: 760px) 82vw, 60vh" />
            <img src={webp888} srcSet={`${webp600} 600w, ${webp888} 888w`} sizes="(max-width: 760px) 82vw, 60vh" width={888} height={1274} alt="Adeola Daniel-Oriazowan, smiling, in a bottle-green dress" fetchPriority="high" />
          </picture>
          <div className="hero-shade" ref={shade} />
        </div>
        <div className="hero-intro">
          <p>
            I’m Adeola, a senior DevOps and platform engineer in Lagos. I lead platform engineering for a regulated fintech group of 30+ subsidiaries, and I answer the pager so the rest of the team can sleep.
          </p>
          <div className="actions">
            <a className="btn" href={mailto}>Email me about a role</a>
            <a className="link" href={profile.resumePdf} download>Download résumé</a>
          </div>
        </div>
        <dl className="hero-facts">
          <div><dt>Tonight</dt><dd>Lead DevOps Engineer, CapitalSage Holdings (Ercas)</dd></div>
          <div><dt>Next</dt><dd>Open to remote work and relocation</dd></div>
        </dl>
      </div>
    </section>
  );
}
