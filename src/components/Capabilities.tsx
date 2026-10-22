import { motion } from "motion/react";
import { capabilities } from "@/data/profile";
import { ease, RevealText, SectionLabel, useSpotlight } from "./ui";

const spans = ["md:col-span-4 md:row-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-3", "md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-2"];

function Glyph({ k }: { k: string }) {
  // Small animated diagrams that hint at each capability.
  const common = "stroke-signal fill-none";
  if (k === "platform")
    return (
      <svg viewBox="0 0 200 120" className="h-full w-full">
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <motion.rect key={`${r}${c}`} x={10 + c * 38} y={10 + r * 36} width="30" height="28" rx="4"
              className="stroke-paper/20 fill-signal/0"
              animate={{ fill: ["rgba(196,255,77,0)", "rgba(196,255,77,.5)", "rgba(196,255,77,0)"] }}
              transition={{ duration: 3, repeat: Infinity, delay: (r * 5 + c) * 0.17 % 3 }} />
          )),
        )}
      </svg>
    );
  if (k === "gitops")
    return (
      <svg viewBox="0 0 200 60" className="h-full w-full">
        <path d="M10 30 H190" className="stroke-paper/20" />
        {[30, 80, 130, 180].map((x, i) => <circle key={x} cx={x} cy="30" r="6" className="fill-ink stroke-paper/40" style={{ animationDelay: `${i}s` }} />)}
        <motion.circle r="4" cy="30" className="fill-signal" animate={{ cx: [10, 190] }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />
      </svg>
    );
  if (k === "sre")
    return (
      <svg viewBox="0 0 200 60" className="h-full w-full">
        <motion.path d="M0 40 L30 40 L40 15 L50 50 L60 35 L90 35 L100 10 L110 45 L120 30 L200 30" className={`${common} stroke-[1.5]`}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }} />
      </svg>
    );
  if (k === "sec")
    return (
      <svg viewBox="0 0 200 60" className="h-full w-full">
        <motion.path d="M100 6 L124 16 V32 C124 44 112 52 100 56 C88 52 76 44 76 32 V16 Z" className={`${common} stroke-[1.5]`} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} />
        <path d="M92 31 L98 37 L109 25" className={`${common} stroke-2`} />
      </svg>
    );
  return null;
}

export default function Capabilities() {
  const spot = useSpotlight();
  return (
    <section className="mx-auto max-w-[1600px] px-4 pb-32 md:px-10">
      <SectionLabel index="02">Where I bring value</SectionLabel>
      <RevealText className="mb-16 max-w-4xl text-5xl leading-[0.95] font-light tracking-tight md:text-7xl" lines={["Eight disciplines.", <span className="font-serif italic text-paper/60">One reliable platform.</span>]} />
      <div className="grid auto-rows-[minmax(220px,auto)] gap-3 md:grid-cols-6">
        {capabilities.map((c, i) => (
          <motion.article
            key={c.key}
            onPointerMove={spot}
            data-cursor="hover"
            className={`spotlight group flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-ink-2 p-7 ${spans[i]}`}
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1, ease, delay: (i % 4) * 0.07 }}
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs text-fog">0{i + 1}</span>
              <div className="flex flex-wrap justify-end gap-1.5">
                {c.tags.map((t) => <span key={t} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-fog">{t}</span>)}
              </div>
            </div>
            <div className={`my-6 ${i === 0 ? "h-40 md:h-64" : "h-12"} opacity-80`}><Glyph k={c.key} /></div>
            <div>
              <h3 className={`${i === 0 ? "text-4xl md:text-5xl" : "text-2xl"} font-light tracking-tight`}>{c.title}</h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-fog">{c.body}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
