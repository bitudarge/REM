"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollRevealResult {
  ref: React.RefObject<HTMLElement>;
  isVisible: boolean;
  progress: number; // 0–1 based on scroll position within element
}

export function useScrollReveal(threshold = 0.15): ScrollRevealResult {
  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold }
    );

    observer.observe(el);

    function onScroll() {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress: 0 when top of element is at bottom of viewport, 1 when bottom of element is at top
      const raw = (vh - rect.top) / (vh + rect.height);
      setProgress(Math.max(0, Math.min(1, raw)));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return { ref: ref as React.RefObject<HTMLElement>, isVisible, progress };
}
