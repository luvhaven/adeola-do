import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { RevealText, SectionLabel } from "./ui";

// A scripted, synthetic incident — shows the diagnostic method, not employer systems.
type Step = { cmd: string; out: string[]; note: string; health: number };

const steps: Step[] = [
  {
    cmd: "kubectl get pods -n payments",
    out: ["NAME                          READY  STATUS             RESTARTS", "payments-api-7d9f8c-x2kq      0/1    CrashLoopBackOff   6", "payments-api-7d9f8c-m8wz      0/1    CrashLoopBackOff   6", "ledger-worker-5c4b7-9pl2      1/1    Running            0"],
    note: "Triage: scope the blast radius. Both API replicas are crash-looping; the worker is fine.",
    health: 22,
  },
  {
    cmd: "kubectl describe pod payments-api-7d9f8c-x2kq -n payments | tail -4",
    out: ["Last State:  Terminated  Reason: Error  Exit Code: 1", "Events:", "  Warning  BackOff  kubelet  Back-off restarting failed container", "  Normal   Pulled   kubelet  Image already present (tag v2.14.0)"],
    note: "Not OOM, not an image pull. The process starts and exits — look at the application logs.",
    health: 22,
  },
  {
    cmd: "kubectl logs payments-api-7d9f8c-x2kq -n payments --previous",
    out: ["INFO  booting payments-api v2.14.0", "FATAL config: required env DB_PASSWORD not set", "exit status 1"],
    note: "Root cause candidate: a missing secret. Something changed in config, not code.",
    health: 22,
  },
  {
    cmd: "git log -1 --oneline -- k8s/payments/externalsecret.yaml",
    out: ["a41c2e9 rotate db creds: rename key db-password → DB_PASS"],
    note: "The secret key was renamed during rotation, but the Deployment still references the old name.",
    health: 22,
  },
  {
    cmd: "git revert a41c2e9 && git push && argocd app sync payments",
    out: ["[main 9be03f1] Revert \"rotate db creds: rename key\"", "Application 'payments' synced · Health: Progressing", "deployment \"payments-api\" successfully rolled out"],
    note: "Mitigate first: revert through GitOps so the fix is auditable. Fix forward properly after.",
    health: 100,
  },
  {
    cmd: "postmortem create --sev 2 --title \"payments-api config drift\"",
    out: ["✓ Timeline captured · Root cause: secret key rename not propagated", "✓ Action: add schema check for ExternalSecret keys in CI", "✓ Action: alert on CrashLoopBackOff > 2m for tier-1 services"],
    note: "Blameless review. Each incident should make the platform harder to break the same way twice.",
    health: 100,
  },
];

function Spark({ health }: { health: number }) {
  const [pts, setPts] = useState<number[]>(() => Array(40).fill(99));
  useEffect(() => {
    const id = setInterval(() => setPts((p) => [...p.slice(1), health + (Math.random() - 0.5) * (health > 50 ? 2 : 10)]), 220);
    return () => clearInterval(id);
  }, [health]);
  const d = pts.map((v, i) => `${(i / 39) * 300},${100 - v * 0.9}`).join(" ");
  const ok = health > 50;
  return (
    <svg viewBox="0 0 300 100" className="h-24 w-full" preserveAspectRatio="none">
      <polyline points={d} fill="none" strokeWidth="1.5" stroke={ok ? "#c4ff4d" : "#ff5c39"} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Incident() {
  const [n, setN] = useState(0);
  const [typing, setTyping] = useState("");
  const [busy, setBusy] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const health = n === 0 ? 22 : steps[n - 1].health;
  const done = n === steps.length;

  const run = () => {
    if (busy || done) return;
    setBusy(true);
    const cmd = steps[n].cmd;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setTyping(cmd.slice(0, i));
      if (i >= cmd.length) {
        clearInterval(id);
        setTimeout(() => { setTyping(""); setN((v) => v + 1); setBusy(false); }, 250);
      }
    }, 18);
  };

  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight, behavior: "smooth" }); }, [n, typing]);

  return (
    <section id="incident" className="mx-auto max-w-[1600px] px-4 py-32 md:px-10">
      <SectionLabel index="05">Live demo · synthetic incident</SectionLabel>
      <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
        <RevealText className="text-5xl leading-[0.95] font-light tracking-tight md:col-span-7 md:text-7xl" lines={["Page fires at 03:12.", <span className="font-serif italic text-heat">Walk the incident with me.</span>]} />
        <p className="text-fog md:col-span-5">A hands-on simulation of how I troubleshoot a CrashLoopBackOff: triage, evidence, root cause, GitOps mitigation and a blameless post-incident review. Press <span className="text-paper">Run next step</span>.</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-line bg-[#07080c] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <div className="flex gap-1.5"><span className="size-3 rounded-full bg-heat/80" /><span className="size-3 rounded-full bg-yellow-400/70" /><span className="size-3 rounded-full bg-signal/80" /></div>
            <span className="font-mono text-[11px] text-fog">oncall@prod-gke · payments</span>
            <button onClick={() => { setN(0); setTyping(""); }} className="text-fog hover:text-paper" aria-label="Restart demo"><RotateCcw className="size-4" /></button>
          </div>
          <div ref={body} className="h-[440px] overflow-auto p-5 font-mono text-[12.5px] leading-relaxed md:text-[13px]">
            <div className="text-heat">🔔 ALERT payments-api 5xx rate 78% · SLO burn rate 14x · sev2</div>
            {steps.slice(0, n).map((s) => (
              <motion.div key={s.cmd} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                <div><span className="text-signal">❯</span> {s.cmd}</div>
                {s.out.map((o, j) => <div key={j} className={`whitespace-pre-wrap ${/FATAL|CrashLoop|Error|Warning/.test(o) ? "text-heat" : /✓|successfully|Running|synced/.test(o) ? "text-signal" : "text-fog"}`}>{o}</div>)}
                <div className="mt-2 border-l border-pulse pl-3 font-sans text-[13px] text-paper/80"># {s.note}</div>
              </motion.div>
            ))}
            {!done && <div className="mt-4"><span className="text-signal">❯</span> {typing}<span className="blink">▍</span></div>}
            {done && <div className="mt-6 text-signal">Incident resolved · MTTR is a team sport. Want this mindset on your platform? ↓</div>}
          </div>
          <div className="flex items-center justify-between border-t border-line px-5 py-3">
            <span className="font-mono text-[11px] text-fog">step {Math.min(n + 1, steps.length)}/{steps.length}</span>
            <button
              onClick={run} disabled={busy || done}
              className="rounded-full bg-signal px-5 py-2 text-sm font-medium text-ink transition-opacity disabled:opacity-30"
            >
              {done ? "Resolved" : n === 0 ? "Acknowledge & run" : "Run next step"}
            </button>
          </div>
        </div>

        <div className="grid gap-3 lg:col-span-4">
          <div className="rounded-3xl border border-line bg-ink-2 p-6">
            <div className="flex justify-between font-mono text-[11px] text-fog"><span>success rate</span><span className={health > 50 ? "text-signal" : "text-heat"}>{health}%</span></div>
            <Spark health={health} />
          </div>
          <div className="rounded-3xl border border-line bg-ink-2 p-6">
            <div className="font-mono text-[11px] text-fog">status</div>
            <div className={`mt-3 text-3xl font-light ${done ? "text-signal" : health > 50 ? "text-paper" : "text-heat"}`}>{done ? "Resolved" : health > 50 ? "Monitoring" : n > 2 ? "Root cause found" : "Investigating"}</div>
            <div className="mt-6 space-y-2">
              {["Triage", "Evidence", "Root cause", "Mitigate", "Review"].map((l, i) => {
                const at = [1, 2, 4, 5, 6][i];
                return (
                  <div key={l} className="flex items-center gap-3 text-sm">
                    <span className={`size-2 rounded-full ${n >= at ? "bg-signal" : "bg-line"}`} />
                    <span className={n >= at ? "text-paper" : "text-fog"}>{l}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
