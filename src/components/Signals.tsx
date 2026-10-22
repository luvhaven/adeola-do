import { useEffect, useRef } from "react";
import { animate, motion, useInView } from "motion/react";
import { signals } from "@/data/profile";
import { ease } from "./ui";

function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 2, ease, onUpdate: (v) => (ref.current!.textContent = Math.round(v) + suffix) });
    return () => c.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export default function Signals() {
  return (
    <section className="mx-auto grid max-w-[1600px] grid-cols-2 border-line px-4 md:grid-cols-4 md:px-10">
      {signals.map((s, i) => (
        <motion.div
          key={s.label}
          className="border-line py-12 pr-4 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease, delay: i * 0.08 }}
        >
          <div className="text-7xl font-light tracking-tighter tabular-nums md:text-8xl"><Count to={s.value} suffix={s.suffix} /></div>
          <div className="mt-3 text-sm text-paper">{s.label}</div>
          <div className="mt-1 font-mono text-[11px] text-fog">{s.detail}</div>
        </motion.div>
      ))}
    </section>
  );
}
