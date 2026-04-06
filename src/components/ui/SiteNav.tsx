"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Lock body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  function scrollTo(href: string) {
    const id = href.replace("#", "");
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  }

  return (
    <>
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          {/* Site title */}
          <button
            onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); setMenuOpen(false); }}
            className="text-base font-bold flex-shrink-0"
            style={{
              color: "#d95f3b",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 72",
            }}
          >
            REM
          </button>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const id = item.href.replace("#", "");
              const isActive = activeId === id;
              return (
                <button
                  key={item.href}
                  onClick={() => scrollTo(item.href)}
                  className="relative text-xs uppercase tracking-[0.08em] transition-colors duration-150"
                  style={{
                    color: isActive ? "#2a2118" : "#9b8c7a",
                    fontFamily: "DM Sans, sans-serif",
                  }}
                >
                  {item.label}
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

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-[5px]"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <motion.span
              className="block h-0.5 w-5 rounded-full"
              style={{ background: "#2a2118", originX: 0.5, originY: 0.5 }}
              animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.22 }}
            />
            <motion.span
              className="block h-0.5 w-5 rounded-full"
              style={{ background: "#2a2118" }}
              animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.18 }}
            />
            <motion.span
              className="block h-0.5 w-5 rounded-full"
              style={{ background: "#2a2118", originX: 0.5, originY: 0.5 }}
              animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.22 }}
            />
          </button>
        </div>
      </motion.nav>

      {/* Mobile full-screen overlay menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[199] md:hidden flex flex-col"
            style={{ background: "rgba(250,246,239,0.98)", backdropFilter: "blur(12px)" }}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {/* Spacer for nav bar */}
            <div className="h-12" />

            <nav className="flex-1 flex flex-col justify-center px-8 py-6 gap-1">
              {NAV_ITEMS.map((item, i) => {
                const id = item.href.replace("#", "");
                const isActive = activeId === id;
                return (
                  <motion.button
                    key={item.href}
                    onClick={() => scrollTo(item.href)}
                    className="text-left py-4 border-b"
                    style={{
                      borderColor: "#e8dfd0",
                      color: isActive ? "#d95f3b" : "#2a2118",
                      fontFamily: "var(--font-display)",
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span
                      className="text-xs mr-3 font-mono"
                      style={{ color: "#d4c9b8", fontFamily: "var(--font-handwriting)" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </motion.button>
                );
              })}
            </nav>

            <p
              className="text-center pb-10"
              style={{
                fontSize: 12,
                color: "#c4b8a8",
                fontFamily: "var(--font-handwriting)",
              }}
            >
              REM — an interactive sleep data story
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
