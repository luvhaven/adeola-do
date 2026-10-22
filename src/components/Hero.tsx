import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, ArrowUpRight, FileDown } from "lucide-react";
import { profile, targetRoles } from "@/data/profile";
import { scrollToId } from "@/lib/useLenis";
import { ease, GitHubIcon, LinkedInIcon, Magnetic } from "./ui";
import photo from "@/assets/profile-photo-enhanced.png";

const Globe = lazy(() => import("./Globe"));

function Letters({ text, delay, show }: { text: string; delay: number; show: boolean }) {
  return (
    <span className="inline-flex overflow-hidden pb-[0.06em]" aria-label={text}>
      {text.split("").map((c, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ y: "110%", rotate: 8 }}
          animate={show ? { y: 0, rotate: 0 } : {}}
          transition={{ duration: 1.2, ease, delay: delay + i * 0.035 }}
        >
          {c === " " ? " " : c}
        </motion.span>
      ))}
    </span>
  );
}

function RoleTicker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % 6), 2400);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative inline-flex h-[1.2em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={i}
          className="font-serif italic text-signal"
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

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const globeY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const globeScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const show = ready;

  return (
    <section id="top" ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pt-24 pb-8 md:px-10">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[900px] -translate-x-1/2 rounded-full bg-pulse/20 blur-[160px]" />

      <motion.div
        className="absolute inset-0 md:left-[30%]"
        style={{ y: globeY, scale: globeScale, opacity: fade }}
        initial={{ opacity: 0 }}
        animate={show ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 0.3 }}
      >
        <Suspense fallback={null}>{show && <Globe />}</Suspense>
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end">
        <motion.div
          className="mb-8 flex w-fit items-center gap-3 rounded-full border border-line bg-ink/60 py-1.5 pr-4 pl-1.5 backdrop-blur-xl"
          initial={{ opacity: 0, y: 20 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease, delay: 0.2 }}
        >
          <img src={photo} alt="Adeola Daniel-Oriazowan" className="size-8 rounded-full object-cover object-top ring-1 ring-signal/40" />
          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-signal" /></span>
          <span className="font-mono text-[11px] tracking-wide text-paper/90">{profile.availability}</span>
        </motion.div>

        <h1 className="text-[12.5vw] leading-[0.86] font-medium tracking-[-0.05em] md:text-[10.5vw]">
          <Letters text={profile.firstName} delay={0.3} show={show} />
          <br />
          <span className="text-paper/40"><Letters text={profile.lastName} delay={0.5} show={show} /></span>
        </h1>

        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <motion.div className="md:col-span-6" initial={{ opacity: 0, y: 30 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.2, ease, delay: 1 }}>
            <p className="text-2xl leading-tight font-light tracking-tight md:text-4xl">
              {profile.title}.<br />
              Hire me as your <RoleTicker />
            </p>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-fog">{profile.tagline} Kubernetes, Terraform, AWS &amp; GCP, GitOps, observability and incident response — for fintech and production systems across four countries.</p>
          </motion.div>

          <motion.div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end" initial={{ opacity: 0, y: 30 }} animate={show ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1.2, ease, delay: 1.15 }}>
            <Magnetic onClick={() => scrollToId("contact")} className="group rounded-full bg-signal px-6 py-3.5 text-sm font-medium text-ink">
              Start a conversation <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
            </Magnetic>
            <Magnetic href={profile.resumePdf} download className="rounded-full border border-line bg-ink/60 px-6 py-3.5 text-sm backdrop-blur-xl hover:border-paper/40">
              <FileDown className="size-4" /> Resume
            </Magnetic>
            <Magnetic href={profile.linkedin} className="rounded-full border border-line bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40"><LinkedInIcon /></Magnetic>
            <Magnetic href={profile.github} className="rounded-full border border-line bg-ink/60 p-3.5 backdrop-blur-xl hover:border-paper/40"><GitHubIcon /></Magnetic>
          </motion.div>
        </div>

        <motion.div
          className="mt-12 flex items-center justify-between border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-fog"
          initial={{ opacity: 0 }} animate={show ? { opacity: 1 } : {}} transition={{ duration: 1, delay: 1.4 }}
        >
          <span>{profile.location} · UTC+1</span>
          <span className="hidden md:inline">AWS · GCP · DigitalOcean · Akamai</span>
          <button onClick={() => scrollToId("about")} className="flex items-center gap-2 hover:text-signal">
            Scroll <ArrowDownRight className="size-3.5" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
