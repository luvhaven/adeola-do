import { useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Check, Copy, FileDown } from "lucide-react";
import { useRef } from "react";
import { profile } from "@/data/profile";
import { GitHubIcon, LinkedInIcon, Magnetic, SectionLabel } from "./ui";

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["20%", "0%"]);

  const copy = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="contact" ref={ref} className="relative overflow-hidden border-t border-line px-4 pt-32 pb-10 md:px-10">
      <div className="pointer-events-none absolute -bottom-60 left-1/2 size-[1000px] -translate-x-1/2 rounded-full bg-signal/10 blur-[180px]" />
      <div className="relative mx-auto max-w-[1600px]">
        <SectionLabel index="08">Let's talk</SectionLabel>
        <motion.h2 style={{ scale, y }} className="origin-left text-[16vw] leading-[0.85] font-medium tracking-[-0.05em] md:text-[11vw]">
          Hiring for <br /><span className="text-gradient font-serif font-normal italic">reliability?</span>
        </motion.h2>

        <div className="mt-16 grid gap-10 md:grid-cols-12 md:items-end">
          <p className="max-w-xl text-lg text-fog md:col-span-6">
            Open to Senior DevOps, Platform, SRE, Cloud Infrastructure and DevSecOps roles — remote or international. Based in Lagos (UTC+1), comfortable overlapping with EMEA and US-East teams.
          </p>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <Magnetic href={`mailto:${profile.email}?subject=Opportunity%20for%20Adeola`} className="group rounded-full bg-signal px-7 py-4 font-medium text-ink">
              Email Adeola <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
            </Magnetic>
            <Magnetic onClick={copy} className="rounded-full border border-line px-7 py-4 hover:border-paper/40">
              {copied ? <Check className="size-4 text-signal" /> : <Copy className="size-4" />} {copied ? "Copied" : profile.email}
            </Magnetic>
          </div>
        </div>

        <div className="mt-24 grid gap-6 border-t border-line pt-8 text-sm md:grid-cols-4">
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-fog hover:text-paper"><LinkedInIcon /> LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-fog hover:text-paper"><GitHubIcon /> GitHub</a>
          <a href={profile.resumePdf} download className="flex items-center gap-3 text-fog hover:text-paper"><FileDown className="size-4" /> Resume PDF</a>
          <a href="/resume.html" target="_blank" className="flex items-center gap-3 text-fog hover:text-paper"><ArrowUpRight className="size-4" /> Web resume</a>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-4 font-mono text-[11px] text-fog">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Press ⌘K / Ctrl+K anywhere</span>
          <span>Built with React 19 · Three.js · Motion · Tailwind v4</span>
        </div>
      </div>
    </section>
  );
}
