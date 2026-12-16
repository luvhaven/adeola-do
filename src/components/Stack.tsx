import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { skills } from "@/data/profile";
import { ease, RevealText, SectionLabel } from "./ui";

export default function Stack() {
  const [t, setT] = useState(0);
  return (
    <section id="stack" className="mx-auto max-w-[1600px] px-4 py-32 md:px-10">
      <SectionLabel index="06">Toolchain</SectionLabel>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <RevealText className="text-5xl leading-[0.95] font-light tracking-tight md:text-7xl" lines={["The stack,", <span className="font-serif italic text-paper/60">by layer.</span>]} />
          <div className="mt-12">
            {skills.map((s, i) => (
              <div key={s.category}>
              <button
                onClick={() => setT(i)} onMouseEnter={() => setT(i)} aria-pressed={t === i}
                className={`group flex w-full items-baseline justify-between gap-4 border-b py-4 text-left transition-colors ${t === i ? "border-signal/60 text-paper" : "border-line text-fog hover:text-paper"}`}
              >
                <span className="flex items-baseline gap-4 text-2xl font-light tracking-tight md:text-[26px]">
                  <span className="font-mono text-xs text-fog">0{i + 1}</span>
                  {s.category}
                </span>
                <span className="shrink-0 font-mono text-xs">{s.items.length}</span>
              </button>
              {/* small screens: the group opens in place, under its own row */}
              {t === i && (
                <div className="flex flex-wrap gap-2 pt-4 pb-5 md:hidden">
                  {s.items.map((k, j) => (
                    <motion.span key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: j * 0.02 }}
                      className={`rounded-xl border px-3.5 py-2 text-[15px] font-light ${j === 0 ? "border-signal/40 bg-signal/5" : "border-line bg-ink-2"}`}>
                      {k}
                    </motion.span>
                  ))}
                </div>
              )}
              </div>
            ))}
          </div>
        </div>
        <div className="relative hidden min-h-[420px] md:sticky md:top-28 md:col-span-7 md:block md:self-start">
          <AnimatePresence mode="wait">
            <motion.div key={t} className="flex flex-wrap content-start gap-2.5" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              {skills[t].items.map((s, i) => (
                <motion.span
                  key={s}
                  initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.6, ease, delay: i * 0.025 }}
                  className={`rounded-2xl border px-5 py-3 text-lg font-light md:text-2xl ${i === 0 ? "border-signal/40 bg-signal/5" : "border-line bg-ink-2"}`}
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
