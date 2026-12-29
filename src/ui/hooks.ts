import { useCallback, useEffect, useRef, useState } from "react";
import { onFrame, type Frame } from "@/night/engine";

/** Runs a callback every frame without re-subscribing when it changes. */
export function useNight(cb: (f: Frame) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => onFrame((f) => ref.current(f)), []);
}

/** Marks an element with data-seen the first time it comes into view; the stylesheet does the rest. */
export function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      el.dataset.seen = "";
      io.disconnect();
    }, { rootMargin: "0px 0px -14% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function useCopy(text: string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("failed");
    }
  }, [text]);
  return [state, copy] as const;
}
