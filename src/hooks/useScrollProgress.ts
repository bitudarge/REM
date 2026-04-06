"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Returns scroll progress (0–1) within a given element ref.
 * Used for section-level scroll tracking in the sticky story.
 */
export function useScrollProgress(ref: React.RefObject<HTMLElement>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementHeight = el.offsetHeight;

      // How far through the element we've scrolled
      const scrolled = -rect.top;
      const total = elementHeight - windowHeight;
      const pct = Math.max(0, Math.min(1, scrolled / total));
      setProgress(pct);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check
    return () => window.removeEventListener("scroll", handleScroll);
  }, [ref]);

  return progress;
}

/**
 * Returns the current step index within a sticky scrollytelling section.
 * stepCount: total number of narrative steps in the section.
 */
export function useScrollStep(ref: React.RefObject<HTMLElement>, stepCount: number) {
  const progress = useScrollProgress(ref);
  const step = Math.min(stepCount - 1, Math.floor(progress * stepCount));
  return { step, progress };
}

/**
 * Tracks global scroll position and returns the current section ID
 * based on IntersectionObserver watching named section elements.
 */
export function useActiveSection(sectionIds: string[]) {
  const [activeSection, setActiveSection] = useState<string>(sectionIds[0] ?? "");

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { threshold: 0.35 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [sectionIds]);

  return activeSection;
}

/**
 * Simple hook to track global page scroll progress (0–1)
 */
export function usePageScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? scrollTop / docHeight : 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return progress;
}
