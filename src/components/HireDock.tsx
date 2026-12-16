import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { profile } from "@/data/profile";
import { scrollToId } from "@/lib/useLenis";
import { ease } from "./ui";
import photo from "@/assets/portrait-avatar.webp";

// Floating call-to-action: appears once the hero is gone, hides at the contact section.
export default function HireDock() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const f = () => {
      const contact = document.getElementById("contact");
      const pastHero = scrollY > innerHeight * 0.9;
      const atContact = contact ? contact.getBoundingClientRect().top < innerHeight * 0.8 : false;
      setShow(pastHero && !atContact);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-2/85 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
            <img src={photo} alt="" width={36} height={36} className="size-9 rounded-full object-cover ring-1 ring-white/10" />
            <div className="hidden pr-3 pl-1.5 leading-tight sm:block">
              <div className="text-sm text-paper">Adeola · Senior DevOps &amp; Platform</div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-signal"><span className="size-1.5 rounded-full bg-signal" />Open to remote &amp; relocation</div>
            </div>
            <a href={profile.resumePdf} download className="flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2.5 text-sm hover:border-paper/40" aria-label="Download resume">
              <FileDown className="size-4" /><span className="hidden sm:inline">Resume</span>
            </a>
            <button onClick={() => scrollToId("contact")} className="group flex items-center gap-1.5 rounded-full bg-signal px-4 py-2.5 text-sm font-medium text-ink">
              Hire Adeola <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
