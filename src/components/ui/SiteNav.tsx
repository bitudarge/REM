"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "Your Sleep", href: "#night-input" },
  { label: "Your Results", href: "#your-results" },
  { label: "The Science", href: "#why-sleep" },
  { label: "Brain Map", href: "#brain-explorer" },
  { label: "Data Lab", href: "#data-lab" },
  { label: "Compare", href: "#compare" },
  { label: "Recovery", href: "#recovery" },
];

export function SiteNav() {
  const [activeId, setActiveId] = useState<string>("");

  // Track active section
  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id);
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  function scrollTo(href: string) {
    const id = href.replace("#", "");
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-[200]"
      style={{
        background: "rgba(250,246,239,0.95)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid #e8dfd0",
      }}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
        {/* Site title */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="text-base font-bold flex-shrink-0"
          style={{
            color: "#d95f3b",
            fontFamily: "var(--font-display)",
            fontVariationSettings: "'opsz' 72",
          }}
        >
          REM
        </button>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const id = item.href.replace("#", "");
            const isActive = activeId === id;
            return (
              <button
                key={item.href}
                onClick={() => scrollTo(item.href)}
                className="relative text-xs uppercase tracking-[0.08em] transition-colors duration-150 group"
                style={{
                  color: isActive ? "#2a2118" : "#9b8c7a",
                  fontFamily: "DM Sans, sans-serif",
                }}
              >
                {item.label}
                {/* Coral underline */}
                <span
                  className="absolute -bottom-0.5 left-0 h-0.5 rounded-full transition-all duration-200"
                  style={{
                    background: "#d95f3b",
                    width: isActive ? "100%" : "0%",
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Mobile: compact dots */}
        <div className="flex md:hidden items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const id = item.href.replace("#", "");
            return (
              <button
                key={item.href}
                onClick={() => scrollTo(item.href)}
                className="w-1.5 h-1.5 rounded-full transition-all duration-200"
                style={{
                  background: activeId === id ? "#d95f3b" : "#d4c9b8",
                  transform: activeId === id ? "scale(1.4)" : "scale(1)",
                }}
                aria-label={item.label}
              />
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}
