import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDownRight, ArrowUpRight, Expand, FileDown, MapPin, X } from "lucide-react";
import { profile, signals, targetRoles } from "@/data/profile";
import { lockScroll, scrollToId } from "@/lib/useLenis";
import { ease, GitHubIcon, LinkedInIcon, Magnetic } from "./ui";
import portrait from "@/assets/portrait.webp";

const Globe = lazy(() => import("./Globe"));

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Skip WebGL on low-power devices, data-saver, or reduced motion.
function canRender3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (reducedMotion()) return false;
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

/** One depth layer: drifts with the pointer, further for larger `depth`. */
function useLayer(px: MotionValue<number>, py: MotionValue<number>, depth: number) {
  return { x: useTransform(px, (v) => v * depth), y: useTransform(py, (v) => v * depth * 0.6) };
}

const pop = { type: "spring", stiffness: 220, damping: 20 } as const;
const years = signals[0];

/** Expanded portrait card. */
function PortraitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    lockScroll(true);
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", key);
      before?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[120] flex items-center justify-center p-4" role="dialog" aria-modal aria-label={`Portrait of ${profile.name}`}>
          <motion.div className="absolute inset-0 bg-ink/80 backdrop-blur-xl" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
          <motion.div
            className="relative aspect-[4/5] w-[min(88vw,460px,calc(84svh*0.8))] overflow-hidden rounded-[28px] border border-white/10 bg-ink-2 shadow-2xl shadow-black [container-type:inline-size]"
            initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 16, transition: { duration: 0.25 } }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(196,255,77,.2),transparent_62%)]" />
            <div className="grid-bg absolute inset-0" />
            <motion.img src={portrait} alt={`Portrait of ${profile.name}`} width={888} height={1274}
              className="absolute inset-x-0 bottom-0 mx-auto h-[96%] w-auto max-w-none object-contain"
              initial={{ y: "8%", scale: 1.06 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 1, ease }} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
            <motion.div className="absolute inset-x-5 bottom-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: 0.25 }}>
              <div className="text-[clamp(14px,6cqi,26px)] leading-tight font-medium tracking-tight">{profile.name}</div>
              <div className="mt-1 text-[clamp(11px,3.4cqi,14px)] text-paper/80">Lead DevOps Engineer · CapitalSage Holdings</div>
              <div className="mt-[4cqi] flex flex-wrap gap-2 text-[clamp(11px,3.3cqi,14px)]">
                <a href={profile.resumePdf} download className="rounded-full bg-signal px-[4cqi] py-[2cqi] font-medium whitespace-nowrap text-ink">Resume</a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-white/20 bg-ink/50 px-[4cqi] py-[2cqi] whitespace-nowrap backdrop-blur"><LinkedInIcon /> LinkedIn</a>
              </div>
            </motion.div>
            <motion.button ref={closeBtn} onClick={onClose} aria-label="Close portrait"
              className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-ink/60 backdrop-blur"
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
              <X className="size-4" />
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/**
 * The portrait stage: globe at the back, the cut-out portrait in front of it, HUD details on top.
 * Layers drift apart with the pointer; the portrait rises out of a mask on first load.
 */
function Stage({ show, three, px, py, progress }: { show: boolean; three: boolean; px: MotionValue<number>; py: MotionValue<number>; progress: MotionValue<number> }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => { if (img.current?.complete) setLoaded(true); }, []);
  const reveal = show && loaded;
  const back = useLayer(px, py, -26);
  const mid = useLayer(px, py, 12);
  const front = useLayer(px, py, 34);
  const zoom = useTransform(progress, [0, 1], [1, 1.1]);
  const sink = useTransform(progress, [0, 1], ["0%", "7%"]);
  const mask = { maskImage: `url(${portrait})`, WebkitMaskImage: `url(${portrait})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" };

  return (
    <div className="relative ml-auto aspect-[888/1274] w-[min(66vw,34svh,320px)] md:w-[min(48vw,44svh,420px)] lg:mx-auto lg:w-[min(100%,53svh,540px)]">
      {/* back: globe + orbit */}
      <motion.div className="pointer-events-none absolute top-[-15%] left-[-27%] aspect-square w-[154%]" style={back} aria-hidden>
        <motion.div className="size-full" initial={{ opacity: 0, scale: 0.9 }} animate={show ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 2.2, ease, delay: 0.3 }}>
          <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(196,255,77,.17),rgba(196,255,77,.04)_45%,transparent_68%)]" />
          {three && <Suspense fallback={null}>{show && <Globe />}</Suspense>}
          <svg viewBox="0 0 200 200" className="orbit absolute inset-[3%] size-[94%] overflow-visible">
            <circle cx="100" cy="100" r="99" fill="none" stroke="rgb(255 255 255 / .14)" strokeWidth=".4" strokeDasharray="1 5" />
            <circle cx="100" cy="1" r="1.6" fill="var(--color-signal)" />
            <circle cx="199" cy="100" r="1" fill="rgb(236 234 228 / .6)" />
          </svg>
          {!three && <div className="absolute inset-[18%] rounded-full border border-white/8" />}
        </motion.div>
      </motion.div>

      {/* mid: the portrait, clipped at the baseline */}
      <div className="absolute inset-x-[-10%] top-[-6%] bottom-0 overflow-hidden">
        <motion.div className="absolute inset-x-[8.33%] top-[5.66%] bottom-0" style={mid}>
          <motion.button
            onClick={() => setOpen(true)}
            aria-label="Expand portrait of Adeola"
            aria-haspopup="dialog"
            data-cursor="hover"
            className="group absolute top-0 left-[-1.5%] block h-[103%] w-[103%] cursor-pointer rounded-[32px] [filter:drop-shadow(0_0_70px_rgba(196,255,77,.13))]"
            style={{ scale: zoom, y: sink, transformOrigin: "50% 100%" }}
          >
            <motion.span className="relative block size-full"
              initial={{ clipPath: "inset(100% 0% 0% 0%)", y: "6%", scale: 1.14 }}
              animate={reveal ? { clipPath: "inset(0% 0% 0% 0%)", y: "0%", scale: 1 } : {}}
              transition={{ duration: 1.5, ease, delay: 0.35 }}
              style={{ transformOrigin: "50% 100%" }}
            >
              <img ref={img} src={portrait} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} alt={`Portrait of ${profile.name}`} width={888} height={1274} fetchPriority="high" draggable={false} className="size-full select-none" />
              {/* light spill in the site's own colours, confined to the figure */}
              <span className="absolute inset-0 mix-blend-soft-light" style={{ ...mask, background: "linear-gradient(100deg, rgb(196 255 77 / .55), transparent 30%, transparent 68%, rgb(124 92 255 / .5))" }} />
              <span className="absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100" style={{ ...mask, background: "radial-gradient(circle at 50% 28%, rgb(255 255 255 / .22), transparent 55%)" }} />
            </motion.span>
          </motion.button>
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[17%] bg-gradient-to-t from-ink via-ink/45 to-transparent lg:block" />
      </div>
      {/* small screens: figure and globe sink into the page so the name can sit over them */}
      <div className="pointer-events-none absolute inset-x-[-70%] bottom-[-2px] h-[46%] bg-gradient-to-t from-ink from-[14%] via-ink/75 to-transparent lg:hidden" aria-hidden />

      {/* front: HUD */}
      <motion.div className="pointer-events-none absolute inset-0" style={front}>
        {(["top-[1%] left-[-7%] border-t border-l", "top-[1%] right-[-7%] border-t border-r", "bottom-[7%] left-[-7%] border-b border-l", "bottom-[7%] right-[-7%] border-b border-r"] as const).map((c, i) => (
          <motion.span key={c} aria-hidden className={`absolute hidden size-5 border-paper/35 lg:block ${c}`}
            initial={{ opacity: 0, scale: 2.2 }} animate={show ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.9, ease, delay: 1.1 + i * 0.06 }} />
        ))}
        <motion.span aria-hidden className="absolute top-[1.5%] left-[-1%] hidden font-mono text-[10px] tracking-[0.22em] text-fog uppercase lg:block"
          initial={{ opacity: 0 }} animate={show ? { opacity: 1 } : {}} transition={{ duration: 1, delay: 1.5 }}>
          6.5244° N · 3.3792° E
        </motion.span>

        <motion.div
          className="absolute top-[21%] left-[-36%] w-max rounded-2xl border border-white/10 bg-ink-2/70 px-3 py-2 shadow-xl shadow-black/40 backdrop-blur-xl md:left-[-30%] lg:top-[15%] lg:right-[-9%] lg:left-auto lg:px-3.5 lg:py-2.5"
          initial={{ opacity: 0, y: 18, scale: 0.9 }} animate={show ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ ...pop, delay: 1.25 }}
        >
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-signal uppercase">
            <span className="relative flex size-1.5"><span className="ping absolute inset-0 rounded-full bg-signal" /><span className="relative size-1.5 rounded-full bg-signal" /></span>
            Now
          </div>
          <div className="mt-1 text-xs leading-tight font-medium text-paper lg:text-sm">Lead DevOps Engineer</div>
          <div className="text-[11px] text-fog lg:text-xs">CapitalSage Holdings</div>
        </motion.div>

        <motion.div
          className="absolute top-[45%] left-[-36%] flex w-max items-center gap-2.5 rounded-2xl border border-white/10 bg-ink-2/70 py-1.5 pr-3.5 pl-3 shadow-xl shadow-black/40 backdrop-blur-xl md:left-[-30%] lg:top-auto lg:bottom-[25%] lg:left-[-13%] lg:gap-3 lg:py-2 lg:pr-4"
          initial={{ opacity: 0, y: 18, scale: 0.9 }} animate={show ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ ...pop, delay: 1.4 }}
        >
          <span className="font-serif text-[32px] leading-none text-signal italic lg:text-5xl">{years.value}{years.suffix}</span>
          <span className="text-[11px] leading-tight text-paper/85 lg:text-xs">years cloud &amp;<br />platform engineering</span>
        </motion.div>

        <motion.button
          onClick={() => setOpen(true)}
          aria-label="Expand portrait of Adeola"
          aria-haspopup="dialog"
          data-cursor="hover"
          className="group pointer-events-auto absolute right-[2%] bottom-[30%] grid size-[76px] cursor-pointer place-items-center rounded-full border border-white/10 bg-ink/65 backdrop-blur-md md:size-[92px] lg:right-[-8%] lg:bottom-[13%] lg:size-[112px]"
          initial={{ opacity: 0, scale: 0.4, rotate: -90 }} animate={show ? { opacity: 1, scale: 1, rotate: 0 } : {}} transition={{ ...pop, delay: 1.55 }}
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
        >
          <svg viewBox="0 0 100 100" className="orbit absolute inset-0 size-full [animation-duration:18s]" aria-hidden>
            <defs><path id="badge-arc" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
            <text className="fill-paper/80 font-mono text-[7.6px] uppercase" textLength="236" lengthAdjust="spacing">
              <textPath href="#badge-arc" textLength="236" lengthAdjust="spacing">Expand portrait ✦ Expand portrait ✦ </textPath>
            </text>
          </svg>
          <span className="grid size-8 place-items-center rounded-full bg-signal text-ink transition-transform duration-500 group-hover:scale-110 group-hover:rotate-90 lg:size-10">
            <Expand className="size-3.5 lg:size-4" />
          </span>
        </motion.button>
      </motion.div>

      <PortraitDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [three] = useState(canRender3D);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const show = ready;

  // Pointer position, -0.5..0.5 from the centre of the hero, eased.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 55, damping: 16, mass: 0.8 });
  const py = useSpring(my, { stiffness: 55, damping: 16, mass: 0.8 });
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section id="top" ref={ref} onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}
      className="relative flex min-h-[100svh] flex-col overflow-clip px-4 pt-16 pb-8 md:px-10 md:pt-20 lg:pt-24">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:grid lg:grid-cols-12 lg:gap-x-6">
        <motion.div className="lg:order-last lg:col-span-5 lg:self-end" style={{ opacity: fade }}>
          <Stage show={show} three={three} px={px} py={py} progress={scrollYProgress} />
        </motion.div>

        <motion.div style={{ y: textY, opacity: fade }} className="relative z-20 -mt-[13svh] md:-mt-[10svh] lg:col-span-7 lg:mt-0 lg:self-center lg:py-6">
          <motion.div
            className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-paper/80 lg:mb-6"
            initial={{ opacity: 0, y: 16 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.2 }}
          >
            <span className="flex items-center gap-2 rounded-full border border-signal/30 bg-signal/10 px-3 py-1.5 text-signal backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-signal" /> {profile.availability}
            </span>
            <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {profile.location} · UTC+1</span>
          </motion.div>

          <h1 className="sr-only">{profile.name}, {profile.title}</h1>
          <div className="text-[13vw] leading-[0.88] font-medium tracking-[-0.045em] md:text-[10.5vw] lg:text-[min(6.1vw,104px)]">
            <Letters text={profile.firstName} delay={0.3} show={show} />
            <br />
            <span className="text-paper/45"><Letters text={profile.lastName} delay={0.45} show={show} /></span>
          </div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.1, ease, delay: 0.8 }}>
            <p className="mt-6 text-3xl leading-[1.1] font-normal tracking-tight md:text-5xl lg:mt-8 lg:text-[clamp(34px,3.2vw,52px)]">
              {profile.title}
            </p>
            <p className="mt-3 text-xl font-light tracking-tight text-paper/80 md:text-2xl">
              Hire me as your <RoleTicker />
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-fog md:text-[17px] lg:mt-6">
              {profile.tagline} Kubernetes, Terraform, AWS &amp; GCP, GitOps, observability and incident response for a regulated fintech group spanning 30+ subsidiaries.
            </p>
          </motion.div>

          <motion.div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-9" initial={{ opacity: 0, y: 24 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.1, ease, delay: 0.95 }}>
            <Magnetic onClick={() => scrollToId("contact")} className="group rounded-full bg-signal px-6 py-3.5 text-[15px] font-medium text-ink">
              Start a conversation <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
            </Magnetic>
            <Magnetic href={profile.resumePdf} download className="rounded-full border border-white/15 bg-ink/60 px-6 py-3.5 text-[15px] backdrop-blur-xl hover:border-paper/40">
              <FileDown className="size-4" /> Download resume
            </Magnetic>
            <Magnetic href={profile.linkedin} className="rounded-full border border-white/15 bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40" label="LinkedIn profile"><LinkedInIcon /></Magnetic>
            <Magnetic href={profile.github} className="rounded-full border border-white/15 bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40" label="GitHub profile"><GitHubIcon /></Magnetic>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        className="relative z-10 mx-auto mt-10 flex w-full max-w-[1600px] items-center justify-between border-t border-line pt-5 font-mono text-xs tracking-[0.15em] text-fog uppercase lg:mt-0"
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
