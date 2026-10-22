import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { lockScroll, scrollToId } from "@/lib/useLenis";
import { ease } from "./ui";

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
    const f = () => setT(new Intl.DateTimeFormat("en-GB", { timeZone: profile.timezone, hour: "2-digit", minute: "2-digit" }).format(new Date()));
    f();
    const id = setInterval(f, 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t}</span>;
}

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const w = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [open, setOpen] = useState(false);

  const [active, setActive] = useState("");

  useEffect(() => {
    if (open) { lockScroll(true); return () => lockScroll(false); }
  }, [open]);

  // Highlight the section currently in the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["top", ...links.map(([id]) => id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 250 : 0);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div className="h-px origin-left bg-signal" style={{ scaleX: w }} />
      <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 md:px-10" aria-label="Primary">
        <button onClick={() => go("top")} className="font-mono text-sm tracking-widest text-paper" aria-label="Back to top">
          ADO<span className="text-signal">/</span>OPS
        </button>
        <div className="isolate hidden items-center gap-1 rounded-full border border-line bg-ink/60 p-1 backdrop-blur-xl md:flex">
          {links.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} aria-current={active === id ? "true" : undefined}
              className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${active === id ? "text-ink" : "text-fog hover:text-paper"}`}>
              {active === id && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-paper" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-fog">
          <span className="hidden lg:inline">Lagos <LagosClock /></span>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("palette:open"))}
            className="hidden rounded-md border border-line px-2 py-1 transition-colors hover:border-paper/40 hover:text-paper md:block"
            aria-label="Open command menu"
          >
            ⌘K
          </button>
          <button onClick={() => setOpen((o) => !o)} className="rounded-full border border-line bg-ink/60 p-2.5 text-paper backdrop-blur-xl md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 top-[65px] z-40 flex flex-col justify-between bg-ink/95 px-4 pt-6 pb-10 backdrop-blur-xl md:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <ul className="space-y-1">
              {links.map(([id, label], i) => (
                <motion.li key={id} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, ease, delay: i * 0.04 }}>
                  <button onClick={() => go(id)} className="w-full border-b border-line py-4 text-left text-4xl font-light tracking-tight">{label}</button>
                </motion.li>
              ))}
            </ul>
            <div className="flex flex-col gap-3">
              <a href={profile.resumePdf} download className="rounded-full bg-signal py-3.5 text-center font-medium text-ink">Download resume</a>
              <a href={`mailto:${profile.email}`} className="rounded-full border border-line py-3.5 text-center">{profile.email}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
