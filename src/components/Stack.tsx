import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { skillTiers } from "@/data/profile";
import { ease, RevealText, SectionLabel } from "./ui";

export default function Stack() {
  const [t, setT] = useState(0);
  return (
    <section id="stack" className="mx-auto max-w-[1600px] px-4 py-32 md:px-10">
      <SectionLabel index="06">Toolchain</SectionLabel>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <RevealText className="text-5xl leading-[0.95] font-light tracking-tight md:text-7xl" lines={["The stack,", <span className="font-serif italic text-paper/60">by depth.</span>]} />
          <div className="mt-12 space-y-1">
            {skillTiers.map((s, i) => (
              <button
                key={s.tier} onClick={() => setT(i)} onMouseEnter={() => setT(i)}
                className={`group flex w-full items-baseline justify-between border-b border-line py-5 text-left transition-colors ${t === i ? "text-paper" : "text-fog hover:text-paper"}`}
              >
                <span className="flex items-baseline gap-4 text-3xl font-light tracking-tight">
                  <span className="font-mono text-[11px] text-fog">T{i + 1}</span>
                  {s.tier}
                </span>
                <span className="font-mono text-[11px]">{s.note} · {s.skills.length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="relative min-h-[420px] md:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div key={t} className="flex flex-wrap content-start gap-2.5" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              {skillTiers[t].skills.map((s, i) => (
                <motion.span
                  key={s}
                  initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.6, ease, delay: i * 0.025 }}
                  className={`rounded-2xl border px-5 py-3 text-lg font-light md:text-2xl ${t === 0 ? "border-signal/40 bg-signal/5" : "border-line bg-ink-2"}`}
                >
                  {s}
                </motion.span>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
