import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/data/profile";
import { scrollToId } from "@/lib/useLenis";

type Cmd = { label: string; hint: string; run: () => void };

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const [toast, setToast] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const cmds: Cmd[] = useMemo(() => [
    { label: "Go to About", hint: "section", run: () => scrollToId("about") },
    { label: "Go to Experience", hint: "section", run: () => scrollToId("work") },
    { label: "Run incident demo", hint: "interactive", run: () => scrollToId("incident") },
    { label: "Go to Stack", hint: "section", run: () => scrollToId("stack") },
    { label: "Download resume (PDF)", hint: "file", run: () => window.open(profile.resumePdf, "_blank") },
    { label: "Open printable resume", hint: "page", run: () => window.open("/resume.html", "_blank") },
    { label: "Copy email address", hint: profile.email, run: () => { navigator.clipboard.writeText(profile.email); setToast("Email copied"); } },
    { label: "Open LinkedIn", hint: "external", run: () => window.open(profile.linkedin, "_blank") },
    { label: "Open GitHub", hint: "external", run: () => window.open(profile.github, "_blank") },
    { label: "Contact", hint: "section", run: () => scrollToId("contact") },
  ], []);

  const list = cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    const ev = () => setOpen(true);
    window.addEventListener("keydown", key);
    window.addEventListener("palette:open", ev);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("palette:open", ev); };
  }, []);

  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(""), 1800); return () => clearTimeout(t); } }, [toast]);

  const exec = (c?: Cmd) => { if (!c) return; setOpen(false); setTimeout(c.run, 120); };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[95] flex items-start justify-center bg-ink/70 px-4 pt-[18vh] backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-ink-2 shadow-2xl shadow-black"
              initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <span className="font-mono text-signal">›</span>
                <input
                  ref={input} value={q} placeholder="Type a command…"
                  onChange={(e) => { setQ(e.target.value); setI(0); }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)); }
                    if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
                    if (e.key === "Enter") exec(list[i]);
                  }}
                  className="w-full bg-transparent py-4 text-paper outline-none placeholder:text-fog"
                />
              </div>
              <ul className="max-h-80 overflow-auto p-2">
                {list.map((c, idx) => (
                  <li key={c.label}>
                    <button onMouseEnter={() => setI(idx)} onClick={() => exec(c)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm ${idx === i ? "bg-signal text-ink" : "text-paper"}`}>
                      {c.label}
                      <span className={`font-mono text-[11px] ${idx === i ? "text-ink/70" : "text-fog"}`}>{c.hint}</span>
                    </button>
                  </li>
                ))}
                {!list.length && <li className="px-3 py-6 text-center text-sm text-fog">No matching command</li>}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div className="fixed bottom-6 left-1/2 z-[96] -translate-x-1/2 rounded-full bg-signal px-5 py-2 font-mono text-xs text-ink" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
