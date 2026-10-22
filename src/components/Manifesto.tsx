import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { profile } from "@/data/profile";
import { SectionLabel } from "./ui";

const statement =
  "I make production boring. Infrastructure that is secure, observable, resilient and maintainable — provisioned as code, shipped through GitOps, watched by real telemetry, and recovered calmly when things break at 3am.";
const lime = "boring.";
const accent = new Set(["secure,", "observable,", "resilient", "maintainable", "calmly"]);

function Word({ w, p, range }: { w: string; p: MotionValue<number>; range: [number, number] }) {
  const o = useTransform(p, range, [0.12, 1]);
  return (
    <motion.span style={{ opacity: o }} className={w === lime ? "font-serif italic text-signal" : accent.has(w) ? "font-serif italic" : ""}>
      {w}{" "}
    </motion.span>
  );
}

export default function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = statement.split(" ");

  return (
    <section id="about" className="mx-auto max-w-[1600px] px-4 py-32 md:px-10 md:py-48">
      <SectionLabel index="01">Positioning</SectionLabel>
      <div ref={ref}>
        <p className="max-w-6xl text-4xl leading-[1.08] font-light tracking-tight md:text-7xl">
          {words.map((w, i) => (
            <Word key={i} w={w} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
          ))}
        </p>
      </div>
      <div className="mt-20 grid gap-10 md:grid-cols-12">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-fog md:col-span-3">About</div>
        <div className="space-y-5 text-lg leading-relaxed text-paper/80 md:col-span-7">
          {profile.summary.map((s) => <p key={s}>{s}</p>)}
          <p className="text-fog">Preparing to deepen security expertise through an M.Sc. in Information Security from January 2027 — the natural bridge from platform engineering into cloud security and DevSecOps.</p>
        </div>
      </div>
    </section>
  );
}
