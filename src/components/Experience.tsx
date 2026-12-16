import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { experience, type Role } from "@/data/profile";
import { ease, SectionLabel } from "./ui";

function Item({ r, i, onActive }: { r: Role; i: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(i); }, [inView, i, onActive]);
  return (
    <motion.article
      ref={ref}
      className="border-t border-line py-14"
      initial={{ opacity: 0.25 }} animate={{ opacity: inView ? 1 : 0.35 }} transition={{ duration: 0.6 }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-3xl font-light tracking-tight md:text-5xl">{r.role}</h3>
        <span className="font-mono text-xs text-fog">{r.period}</span>
      </div>
      <div className="mt-2 text-lg text-paper/90">{r.company} <span className="text-fog">· {r.team ? `${r.team} · ` : ""}{r.location}</span></div>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/80">{r.scope}</p>
      <ul className="mt-6 space-y-3">
        {r.points.map((p) => (
          <li key={p} className="flex gap-4 text-base leading-relaxed text-fog">
            <span className="mt-3 h-px w-4 shrink-0 bg-paper/30" />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-2">
        {r.stack.map((s) => <span key={s} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-paper/70">{s}</span>)}
      </div>
    </motion.article>
  );
}

export default function Experience() {
  const [active, setActive] = useState(0);
  const r = experience[active];
  return (
    <section id="work" className="mx-auto max-w-[1600px] px-4 py-32 md:px-10">
      <SectionLabel index="04">Release history</SectionLabel>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="sticky top-28">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-fog">v{experience.length - active}.0 · {active === 0 ? "current" : "shipped"}</div>
            <div className="relative mt-4 h-[0.9em] overflow-hidden text-[28vw] leading-[0.9] font-light tracking-tighter md:text-[11vw]">
              <AnimatePresence mode="popLayout">
                <motion.div key={r.start} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.8, ease }}>
                  {r.start}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-8 hidden space-y-2 md:block">
              {experience.map((e, i) => (
                <div key={e.company} className={`flex items-center gap-3 text-sm transition-colors ${i === active ? "text-paper" : "text-fog/60"}`}>
                  <span className={`h-px transition-all duration-500 ${i === active ? "w-10 bg-signal" : "w-4 bg-line"}`} />
                  {e.company}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="md:col-span-8">
          {experience.map((e, i) => <Item key={e.company} r={e} i={i} onActive={setActive} />)}
        </div>
      </div>
    </section>
  );
}
