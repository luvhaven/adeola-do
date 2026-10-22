import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ease } from "./ui";

const steps = [
  "terraform apply -auto-approve",
  "kubectl rollout status deploy/portfolio",
  "argocd app sync adeola --prune",
  "healthcheck: 200 OK",
];

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const t0 = performance.now();
    const total = 1900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / total);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      setN(Math.min(steps.length, Math.floor(p * steps.length) + 1));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = "";
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 md:p-10"
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 1, ease }}
      style={{ clipPath: "inset(0 0 0% 0)" }}
    >
      <div className="font-mono text-xs text-fog">
        {steps.slice(0, n).map((s, i) => (
          <div key={s} className="flex gap-3">
            <span className="text-signal">$</span>
            <span className={i === n - 1 && pct < 100 ? "text-paper" : ""}>{s}</span>
            {i < n - 1 || pct === 100 ? <span className="text-signal">✓</span> : <span className="blink">▍</span>}
          </div>
        ))}
      </div>
      <div className="flex items-end justify-between">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-fog">Provisioning experience</div>
        <div className="font-sans text-[22vw] leading-[0.8] font-light tracking-tighter tabular-nums md:text-[14vw]">
          {pct}
          <span className="text-signal">%</span>
        </div>
      </div>
    </motion.div>
  );
}
