import { useCallback, useEffect, useRef, useState } from "react";
import { onFrame, type Frame } from "@/night/engine";

/** Runs a callback every frame without re-subscribing when it changes. */
export function useNight(cb: (f: Frame) => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => onFrame((f) => ref.current(f)), []);
}

export function useCopy(text: string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  }, [text]);
  return [state, copy] as const;
}
