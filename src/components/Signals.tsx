import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { signals } from "@/data/profile";
import { ease } from "./ui";

// Counts up once in view. Renders the real value by default so it can never get stuck at 0.
function Count({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = `${to}${suffix}`;
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let done = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        el.textContent = `${Math.round(to * (1 - Math.pow(1 - p, 4)))}${suffix}`;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      // rAF can be throttled; always land on the real value.
      done = window.setTimeout(() => { cancelAnimationFrame(raf); el.textContent = final; }, 1800);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(done); el.textContent = final; };
  }, [to, suffix, final]);
  return <span ref={ref}>{final}</span>;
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
          <div className="mt-1 font-mono text-xs text-fog">{s.detail}</div>
        </motion.div>
      ))}
    </section>
  );
}
