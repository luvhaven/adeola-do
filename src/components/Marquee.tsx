import { targetRoles } from "@/data/profile";

export default function Marquee() {
  const row = [...targetRoles, ...targetRoles];
  return (
    <div className="relative overflow-hidden border-y border-line bg-ink-2 py-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <div className="marquee flex w-max gap-10 whitespace-nowrap" style={{ ["--dur" as string]: "60s" }}>
        {row.map((r, i) => (
          <span key={i} className="flex items-center gap-10 text-2xl font-light tracking-tight text-paper/80 md:text-4xl">
            {i % 2 ? <span className="font-serif italic text-paper">{r}</span> : r}
            <span className="text-signal">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
