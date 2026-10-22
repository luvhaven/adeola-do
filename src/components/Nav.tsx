import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { profile } from "@/data/profile";
import { scrollToId } from "@/lib/useLenis";

const links = [
  ["about", "About"],
  ["work", "Experience"],
  ["incident", "Live demo"],
  ["stack", "Stack"],
  ["contact", "Contact"],
] as const;

function LagosClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat("en-GB", { timeZone: profile.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date()));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t}</span>;
}

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const w = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div className="h-px origin-left bg-signal" style={{ scaleX: w }} />
      <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 md:px-10">
        <button onClick={() => scrollToId("top")} className="font-mono text-xs tracking-widest text-paper">
          ADO<span className="text-signal">/</span>OPS
        </button>
        <div className="hidden items-center gap-1 rounded-full border border-line bg-ink/60 p-1 backdrop-blur-xl md:flex">
          {links.map(([id, label]) => (
            <button key={id} onClick={() => scrollToId(id)} className="rounded-full px-4 py-1.5 text-[13px] text-fog transition-colors hover:bg-white/5 hover:text-paper">
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] text-fog">
          <span className="hidden lg:inline">LOS <LagosClock /></span>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("palette:open"))}
            className="rounded-md border border-line px-2 py-1 transition-colors hover:border-signal hover:text-signal"
          >
            ⌘K
          </button>
        </div>
      </nav>
    </header>
  );
}
