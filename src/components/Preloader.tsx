import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ease } from "./ui";

const steps = ["terraform apply", "argocd app sync adeola", "healthcheck: 200 OK"];
const KEY = "ado:booted";

export function hasBooted() {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
}

// Shown once per session; ~0.9s; any click or key skips it.
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const finish = () => {
      try { sessionStorage.setItem(KEY, "1"); } catch { /* storage unavailable */ }
      onDone();
    };
    const t0 = performance.now();
    const total = 900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / total);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointerdown", finish, { once: true });
    window.addEventListener("keydown", finish, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, [onDone]);

  const n = Math.min(steps.length, Math.floor((pct / 100) * steps.length) + 1);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 md:p-10"
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.8, ease }}
      style={{ clipPath: "inset(0 0 0% 0)" }}
      aria-hidden
    >
      <div className="font-mono text-xs text-fog">
        {steps.slice(0, n).map((s) => (
          <div key={s} className="flex gap-3"><span className="text-signal">$</span>{s}</div>
        ))}
      </div>
      <div className="flex items-end justify-between">
        <div className="font-mono text-xs tracking-[0.25em] text-fog uppercase">Click to skip</div>
        <div className="text-[22vw] leading-[0.8] font-light tracking-tighter tabular-nums md:text-[12vw]">{pct}</div>
      </div>
    </motion.div>
  );
}
