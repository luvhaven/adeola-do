import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, ArrowUpRight, FileDown, MapPin } from "lucide-react";
import { profile, targetRoles } from "@/data/profile";
import { scrollToId } from "@/lib/useLenis";
import { ease, GitHubIcon, LinkedInIcon, Magnetic } from "./ui";
import photo from "@/assets/profile-photo-enhanced.png";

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

function Portrait({ show }: { show: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  return (
    <motion.figure
      ref={ref}
      className="relative w-full max-w-[150px] md:mx-auto md:max-w-[440px]"
      initial={{ opacity: 0, y: 40, clipPath: "inset(100% 0 0 0 round 28px)" }}
      animate={show ? { opacity: 1, y: 0, clipPath: "inset(0% 0 0 0 round 28px)" } : {}}
      transition={{ duration: 1.4, ease, delay: 0.25 }}
      style={{ y }}
    >
      <div className="absolute -inset-6 rounded-[40px] bg-signal/10 blur-3xl" aria-hidden />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-ink-2">
        <motion.img
          src={photo}
          alt="Portrait of Adeola Daniel-Oriazowan"
          className="size-full object-cover object-[50%_20%]"
          style={{ scale: imgScale }}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/70 to-transparent" aria-hidden />
        <figcaption className="absolute inset-x-4 bottom-4 hidden md:flex items-center justify-between rounded-2xl border border-white/10 bg-ink/70 px-4 py-3 backdrop-blur-xl">
          <div>
            <div className="text-sm font-medium text-paper">Lead DevOps Engineer</div>
            <div className="font-mono text-xs text-fog">CapitalSage Holdings</div>
          </div>
          <span className="flex items-center gap-2 font-mono text-xs text-signal">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-signal" /></span>
            Ready
          </span>
        </figcaption>
      </div>
    </motion.figure>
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

      {/* Globe sits behind the portrait as a backdrop */}
      <motion.div
        className="pointer-events-none absolute top-[6%] right-[-35%] size-[130vw] md:top-[-8%] md:right-[-14%] md:size-[min(90vw,1100px)]"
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

      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto grid w-full max-w-[1600px] flex-1 items-center gap-6 md:grid-cols-12 md:gap-10">
        <div className="order-2 md:order-1 md:col-span-7">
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
          <div className="text-[13vw] leading-[0.88] font-medium tracking-[-0.045em] md:text-[7.2vw]" aria-hidden>
            <Letters text={profile.firstName} delay={0.3} show={show} />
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

        <div className="order-1 md:order-2 md:col-span-5">
          <Portrait show={show} />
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
