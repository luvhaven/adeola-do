import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

// A soft follower ring; the native cursor stays visible.
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 400, damping: 38, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 400, damping: 38, mass: 0.5 });
  const [hover, setHover] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHover(!!(e.target as HTMLElement).closest("a, button, [data-cursor='hover']"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[89] -translate-1/2 rounded-full border border-paper/25"
      style={{ x: sx, y: sy }}
      animate={{ width: hover ? 52 : 28, height: hover ? 52 : 28, borderColor: hover ? "rgba(196,255,77,.6)" : "rgba(236,234,228,.25)" }}
      transition={{ duration: 0.25 }}
    />
  );
}
