import { motion } from "motion/react";
import { certifications, profile } from "@/data/profile";
import { ease, SectionLabel } from "./ui";

const badge = { earned: "text-signal border-signal/40", training: "text-paper/70 border-line", progress: "text-pulse border-pulse/40" };
const label = { earned: "Earned", training: "Training", progress: "In progress" };

export default function Credentials() {
  return (
    <section className="mx-auto max-w-[1600px] px-4 py-32 md:px-10">
      <SectionLabel index="07">Credentials & education</SectionLabel>
      <div className="grid gap-16 md:grid-cols-2">
        <div>
          {certifications.map((c, i) => (
            <motion.div
              key={c.name}
              className="flex items-center justify-between gap-6 border-b border-line py-5"
              initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease, delay: i * 0.05 }}
            >
              <div>
                <div className="text-lg font-light">{c.name}</div>
                <div className="mt-1 font-mono text-[11px] text-fog">{c.issuer} · {c.year}</div>
              </div>
              <span className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${badge[c.status]}`}>{label[c.status]}</span>
            </motion.div>
          ))}
        </div>
        <div className="space-y-3">
          {profile.education.map((e, i) => (
            <motion.div
              key={e.degree}
              className={`rounded-3xl border p-8 ${i === 0 ? "border-pulse/40 bg-gradient-to-br from-pulse/15 to-transparent" : "border-line bg-ink-2"}`}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: i * 0.1 }}
            >
              <div className="font-mono text-[11px] text-fog">{e.period}</div>
              <div className="mt-4 text-3xl font-light tracking-tight md:text-4xl">{e.degree}</div>
              <div className="mt-2 text-paper/70">{e.institution}</div>
              <div className="mt-4 text-sm text-fog">{e.note}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
