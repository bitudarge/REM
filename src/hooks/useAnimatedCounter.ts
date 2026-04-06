"use client";

import { useEffect, useRef, useState } from "react";

export function useAnimatedCounter(
  target: number,
  duration = 900,
  startOnMount = false
): { value: number; ref: React.RefObject<HTMLElement>; trigger: () => void } {
  const ref = useRef<HTMLElement>(null);
  const [value, setValue] = useState(0);
  const [triggered, setTriggered] = useState(startOnMount);
  const animRef = useRef<number | null>(null);

  function trigger() {
    setTriggered(true);
  }

  useEffect(() => {
    const el = ref.current;
    if (!el || triggered) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setTriggered(true);
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [triggered]);

  useEffect(() => {
    if (!triggered) return;

    const start = performance.now();
    const from = 0;

    function step(now: number) {
      const elapsed = now - start;
      const pct = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - pct, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (pct < 1) {
        animRef.current = requestAnimationFrame(step);
      }
    }

    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [triggered, target, duration]);

  return { value, ref: ref as React.RefObject<HTMLElement>, trigger };
}
