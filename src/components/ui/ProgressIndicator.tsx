"use client";

import { motion } from "framer-motion";
import { usePageScrollProgress, useActiveSection } from "@/hooks/useScrollProgress";

const SECTIONS = [
  { id: "hero", label: "How you slept" },
  { id: "nights", label: "The week" },
  { id: "results", label: "Your results" },
  { id: "why-sleep", label: "The science" },
  { id: "brain-explorer", label: "Brain map" },
  { id: "debt-lab", label: "Data lab" },
  { id: "compare", label: "Compare" },
  { id: "recovery", label: "Recovery" },
];

export function ProgressIndicator() {
  const progress = usePageScrollProgress();
  const activeSection = useActiveSection(SECTIONS.map((s) => s.id));

  return (
    <>
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5" style={{ background: "#e8dfd0" }}>
        <motion.div
          className="h-full"
          style={{
            width: `${progress * 100}%`,
            background: "linear-gradient(90deg, #d95f3b, #e8c040, #5a8a5f)",
          }}
        />
      </div>

      {/* Side nav dots */}
      <nav className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-3">
        {SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <motion.a
              key={section.id}
              href={`#${section.id}`}
              className="group flex items-center gap-2 justify-end"
              title={section.label}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth" });
              }}
              whileHover={{ x: -2 }}
            >
              <motion.span
                className="text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  color: "#9b8c7a",
                  fontFamily: "var(--font-handwriting)",
                  ...(isActive ? { opacity: 0.8 } : {}),
                }}
              >
                {section.label}
              </motion.span>

              <motion.div
                className="rounded-full"
                animate={{
                  width: isActive ? 8 : 5,
                  height: isActive ? 8 : 5,
                  backgroundColor: isActive ? "#d95f3b" : "#d4c9b8",
                  boxShadow: isActive ? "0 0 0 3px rgba(217,95,59,0.2)" : "none",
                }}
                whileHover={{ backgroundColor: "#d95f3b", scale: 1.2 }}
                transition={{ duration: 0.2 }}
              />
            </motion.a>
          );
        })}
      </nav>
    </>
  );
}
