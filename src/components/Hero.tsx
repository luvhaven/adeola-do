import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Expand, FileDown, MapPin, X } from "lucide-react";
import { profile, targetRoles } from "@/data/profile";
import { lockScroll, scrollToId } from "@/lib/useLenis";
import { ease, GitHubIcon, LinkedInIcon, Magnetic } from "./ui";
import photo from "@/assets/profile-photo-enhanced.png";
import face from "@/assets/portrait-face.jpg";

const Globe = lazy(() => import("./Globe"));

// Skip WebGL on low-power devices, data-saver, or reduced motion.
function canRender3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return false;
  return true;
}

function Letters({ text, delay, show }: { text: string; delay: number; show: boolean }) {
  return (
    <span className="inline-flex overflow-hidden pb-[0.06em]" aria-hidden>
      {text.split("").map((c, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "110%" }}
          animate={show ? { y: 0 } : {}}
          transition={{ duration: 1.1, ease, delay: delay + i * 0.03 }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

function RoleTicker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % 6), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative inline-flex h-[1.25em] overflow-hidden align-bottom" aria-live="off">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={i}
          className="font-serif text-signal italic"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          {targetRoles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const morph = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;
// Underdamped spring: overshoots and settles like a drop finding its place.
const drop = { type: "spring", stiffness: 150, damping: 13, mass: 1.1 } as const;

/**
 * Small pill portrait inline with the name. On first load it appears full size,
 * then shrinks into the pill with a sticky water-drop wobble. Click to expand again.
 */
function Portrait({ show }: { show: boolean }) {
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState<"pending" | "big" | "done">(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? "done" : "pending",
  );
  const [landed, setLanded] = useState(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const started = useRef(intro !== "pending");
  useEffect(() => {
    if (!show || started.current) return;
    started.current = true;
    setIntro("big");
    setTimeout(() => { setIntro("done"); setLanded(1); }, 1500);
  }, [show]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", key);
      trigger.current?.focus();
    };
  }, [open]);

  const big = open || intro === "big";
  const t = intro === "big" || landed ? drop : morph;

  return (
    <>
      <motion.button
        ref={trigger}
        onClick={() => setOpen(true)}
        aria-label="View portrait of Adeola"
        aria-haspopup="dialog"
        className="group relative ml-[0.12em] inline-block h-[0.62em] w-[1.05em] translate-y-[-0.06em] align-middle"
        key={landed}
        animate={landed ? { scaleX: [1, 1.18, 0.92, 1.04, 1], scaleY: [1, 0.84, 1.1, 0.97, 1] } : {}}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.35 }}
        onAnimationComplete={() => landed && setLanded(0)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
      >
        {!big && (
          <motion.span layoutId="portrait" transition={t} className="absolute inset-0 overflow-hidden rounded-full ring-1 ring-white/15" style={{ borderRadius: 999 }}>
            <motion.img layout transition={t} src={face} alt="" className="size-full object-cover object-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
          </motion.span>
        )}
        <span className="pointer-events-none absolute -right-1 -bottom-1 flex size-[0.22em] min-h-5 min-w-5 items-center justify-center rounded-full bg-signal text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand className="size-3" />
        </span>
      </motion.button>

      {createPortal(<AnimatePresence>
        {big && (
          <motion.div
            className={`fixed inset-0 z-[120] flex items-center justify-center p-4 ${open ? "" : "pointer-events-none"}`}
            role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label={open ? "Portrait of Adeola Daniel-Oriazowan" : undefined} aria-hidden={!open || undefined}
          >
            <motion.div className={`absolute inset-0 ${open ? "bg-ink/80 backdrop-blur-xl" : "bg-ink/40"}`} onClick={() => setOpen(false)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
            <motion.div layoutId="portrait" transition={t}
              initial={intro === "big" ? { opacity: 0, scale: 0.85, filter: "blur(12px)" } : false}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              className="relative aspect-[4/5] w-[min(88vw,440px,calc(82svh*0.8))] overflow-hidden [container-type:inline-size] border border-white/10 shadow-2xl shadow-black" style={{ borderRadius: 28 }}>
              <motion.img layout transition={t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={photo} alt="Portrait of Adeola Daniel-Oriazowan" className="size-full object-cover object-[50%_22%]" />
              {open && <>
              <motion.div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ delay: 0.2 }} />
              <motion.div className="absolute inset-x-5 bottom-5"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }} transition={{ duration: 0.6, ease, delay: 0.25 }}>
                <div className="text-[clamp(14px,6cqi,26px)] leading-tight font-medium tracking-tight">{profile.name}</div>
                <div className="mt-1 text-[clamp(11px,3.4cqi,14px)] text-paper/80">Lead DevOps Engineer · CapitalSage Holdings</div>
                <div className="mt-[4cqi] flex flex-wrap gap-2 text-[clamp(11px,3.3cqi,14px)]">
                  <a href={profile.resumePdf} download className="rounded-full bg-signal px-[4cqi] py-[2cqi] font-medium whitespace-nowrap text-ink">Resume</a>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-white/20 bg-ink/50 px-[4cqi] py-[2cqi] whitespace-nowrap backdrop-blur"><LinkedInIcon /> LinkedIn</a>
                </div>
              </motion.div>
              <motion.button ref={closeBtn} onClick={() => setOpen(false)} aria-label="Close portrait"
                className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-ink/60 backdrop-blur"
                initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }} transition={{ delay: 0.3 }}>
                <X className="size-4" />
              </motion.button>
              </>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [three] = useState(canRender3D);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const globeY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const show = ready;

  return (
    <section id="top" ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pt-24 pb-8 md:px-10">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />

      <motion.div
        className="pointer-events-none absolute top-[4%] right-[-45%] size-[130vw] md:top-[-6%] md:right-[-12%] md:size-[min(82vw,1050px)]"
        style={{ y: globeY, opacity: fade }}
        initial={{ opacity: 0 }}
        animate={show ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 0.4 }}
        aria-hidden
      >
        {three ? (
          <Suspense fallback={null}>{show && <Globe />}</Suspense>
        ) : (
          <div className="size-full rounded-full bg-[radial-gradient(circle_at_40%_35%,rgba(196,255,77,.14),transparent_60%)]" />
        )}
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 items-center">
        <div className="max-w-[920px]">
          <motion.div
            className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-paper/80"
            initial={{ opacity: 0, y: 16 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.2 }}
          >
            <span className="flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-3 py-1.5 text-signal">
              <span className="size-1.5 rounded-full bg-signal" /> {profile.availability}
            </span>
            <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {profile.location} · UTC+1</span>
          </motion.div>

          <h1 className="sr-only">{profile.name}, {profile.title}</h1>
          <div className="text-[13vw] leading-[0.88] font-medium tracking-[-0.045em] md:text-[7.2vw]">
            <Letters text={profile.firstName} delay={0.3} show={show} />
            <Portrait show={show} />
            <br />
            <span className="text-paper/45"><Letters text={profile.lastName} delay={0.45} show={show} /></span>
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.1, ease, delay: 0.8 }}>
            <p className="mt-8 text-3xl leading-[1.1] font-normal tracking-tight md:text-5xl">
              {profile.title}
            </p>
            <p className="mt-3 text-xl font-light tracking-tight text-paper/80 md:text-2xl">
              Hire me as your <RoleTicker />
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-fog md:text-[17px]">
              {profile.tagline} Kubernetes, Terraform, AWS &amp; GCP, GitOps, observability and incident response — for fintech and production systems across four countries.
            </p>
          </motion.div>

          <motion.div className="mt-9 flex flex-wrap items-center gap-3" initial={{ opacity: 0, y: 24 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.1, ease, delay: 0.95 }}>
            <Magnetic onClick={() => scrollToId("contact")} className="group rounded-full bg-signal px-6 py-3.5 text-[15px] font-medium text-ink">
              Start a conversation <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
            </Magnetic>
            <Magnetic href={profile.resumePdf} download className="rounded-full border border-white/15 bg-ink/60 px-6 py-3.5 text-[15px] backdrop-blur-xl hover:border-paper/40">
              <FileDown className="size-4" /> Download resume
            </Magnetic>
            <Magnetic href={profile.linkedin} className="rounded-full border border-white/15 bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40" label="LinkedIn profile"><LinkedInIcon /></Magnetic>
            <Magnetic href={profile.github} className="rounded-full border border-white/15 bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40" label="GitHub profile"><GitHubIcon /></Magnetic>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="relative z-10 mx-auto mt-10 flex w-full max-w-[1600px] items-center justify-between border-t border-line pt-5 font-mono text-xs tracking-[0.15em] text-fog uppercase"
        initial={{ opacity: 0 }} animate={show ? { opacity: 1 } : {}} transition={{ duration: 1, delay: 1.2 }}
      >
        <span>AWS · GCP · DigitalOcean · Akamai</span>
        <button onClick={() => scrollToId("about")} className="flex items-center gap-2 hover:text-paper">
          Scroll <ArrowDownRight className="size-3.5" />
        </button>
      </motion.div>
    </section>
  );
}
