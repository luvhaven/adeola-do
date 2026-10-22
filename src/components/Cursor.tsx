import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [hover, setHover] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.body.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(!!t.closest("a, button, [data-cursor='hover']"));
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.body.classList.remove("has-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div className="pointer-events-none fixed top-0 left-0 z-[90] size-1.5 -translate-1/2 rounded-full bg-signal" style={{ x, y }} />
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[89] -translate-1/2 rounded-full border border-signal/60 mix-blend-difference"
        style={{ x: sx, y: sy }}
        animate={{ width: hover ? 64 : 32, height: hover ? 64 : 32, backgroundColor: hover ? "rgba(196,255,77,1)" : "rgba(196,255,77,0)" }}
        transition={{ duration: 0.25 }}
      />
    </>
  );
}
