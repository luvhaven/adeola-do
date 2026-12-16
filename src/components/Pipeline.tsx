import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ease, SectionLabel } from "./ui";

const stages = [
  { k: "commit", tool: "git push", title: "Change as code", body: "Every infra and app change starts as a reviewed pull request. No snowflakes, no console clicks." },
  { k: "ci", tool: "GitHub Actions", title: "Build & test", body: "Pipelines build images, run tests and fail fast, so broken code never reaches a cluster." },
  { k: "scan", tool: "IAM · RBAC · Secrets", title: "Shift security left", body: "Access control, secrets management and TLS/certificate automation sit in the path to production, not after it." },
  { k: "iac", tool: "Terraform", title: "Plan the platform", body: "Infrastructure is planned, diffed and applied as code across AWS, GCP, DigitalOcean and Akamai." },
  { k: "sync", tool: "Argo CD", title: "GitOps sync", body: "Git is the source of truth. Argo CD reconciles clusters to it, so drift is visible and reversible." },
  { k: "k8s", tool: "Kubernetes · Helm", title: "Progressive rollout", body: "Health-checked rollouts with resource limits and readiness probes; roll back in one command." },
  { k: "obs", tool: "New Relic · CloudWatch", title: "Observe & respond", body: "Telemetry, alerting and incident response close the loop, and every incident feeds the next improvement." },
];

function Stage({ s, i, p }: { s: (typeof stages)[number]; i: number; p: MotionValue<number> }) {
  const at = i / (stages.length - 1);
  const lit = useTransform(p, [at - 0.12, at], [0, 1]);
  const border = useTransform(lit, [0, 1], ["rgba(255,255,255,0.08)", "rgba(196,255,77,0.7)"]);
  const dot = useTransform(lit, [0, 1], ["#12151f", "#c4ff4d"]);
  return (
    <motion.div style={{ borderColor: border }} className="relative flex h-[56vh] w-[78vw] shrink-0 flex-col justify-between rounded-3xl border bg-ink-2 p-8 md:w-[30vw]">
      <div className="flex items-center justify-between font-mono text-xs text-fog">
        <span>STAGE 0{i + 1}</span>
        <motion.span style={{ backgroundColor: dot }} className="size-2.5 rounded-full" />
      </div>
      <div>
        <div className="font-mono text-xs text-paper/60">{s.tool}</div>
        <h3 className="mt-3 text-4xl font-light tracking-tight md:text-5xl">{s.title}</h3>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">{s.body}</p>
      </div>
    </motion.div>
  );
}

export default function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-78%"]);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [desktop, setDesktop] = useState(() => matchMedia("(min-width: 768px)").matches);
  useEffect(() => {
    const m = matchMedia("(min-width: 768px)");
    const f = () => setDesktop(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  if (!desktop)
    return (
      <section className="px-4 py-24">
        <SectionLabel index="03">How I ship</SectionLabel>
        <h2 className="mb-10 text-5xl leading-[0.95] font-light tracking-tight">Commit to <span className="font-serif italic">production</span></h2>
        <ol className="relative space-y-3 border-l border-line pl-6">
          {stages.map((s, i) => (
            <motion.li key={s.k} className="relative rounded-2xl border border-line bg-ink-2 p-6"
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.7, ease }}>
              <span className="absolute top-7 -left-[29px] size-2.5 rounded-full bg-signal" />
              <div className="font-mono text-xs text-fog">0{i + 1} · {s.tool}</div>
              <h3 className="mt-2 text-2xl font-light">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fog">{s.body}</p>
            </motion.li>
          ))}
        </ol>
      </section>
    );

  return (
    <section ref={ref} className="relative h-[250vh] bg-ink">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-10 flex w-full max-w-[1600px] items-end justify-between px-4 md:px-10">
          <div>
            <SectionLabel index="03">How I ship</SectionLabel>
            <h2 className="-mt-4 text-5xl leading-[0.95] font-light tracking-tight md:text-7xl">
              Commit to <span className="font-serif italic">production</span>
            </h2>
          </div>
          <div className="hidden w-64 md:block">
            <div className="mb-2 font-mono text-xs text-fog">pipeline progress</div>
            <div className="h-px w-full bg-line"><motion.div className="h-px origin-left bg-signal" style={{ scaleX: bar }} /></div>
          </div>
        </div>
        <motion.div style={{ x }} className="flex gap-4 pl-4 md:pl-10">
          {stages.map((s, i) => <Stage key={s.k} s={s} i={i} p={scrollYProgress} />)}
        </motion.div>
      </div>
    </section>
  );
}
