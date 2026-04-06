"use client";

import { useRef, useEffect, useState, ReactNode } from "react";
import { motion } from "framer-motion";

interface ScrollChapterProps {
  chapterNumber?: string; // e.g. "01"
  label?: string;         // e.g. "Why it matters"
  stagger?: boolean;
  children: ReactNode;
  className?: string;
}

export function ScrollChapter({
  chapterNumber,
  label,
  stagger = false,
  children,
  className = "",
}: ScrollChapterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const containerVariants = {
    hidden: {},
    visible: stagger ? { transition: { staggerChildren: 0.12 } } : {},
  };

  const childVariants = {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Chapter label in margin */}
      {(chapterNumber || label) && (
        <div
          className="absolute -top-2 left-0 flex items-center gap-2 pointer-events-none select-none"
          style={{ opacity: isVisible ? 0.7 : 0, transition: "opacity 0.6s ease 0.2s" }}
        >
          {chapterNumber && (
            <span
              style={{
                color: "#d95f3b",
                fontFamily: "Caveat, cursive",
                fontSize: "11px",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
              }}
            >
              {chapterNumber}
            </span>
          )}
          {label && (
            <span
              style={{
                color: "#9b8c7a",
                fontFamily: "Caveat, cursive",
                fontSize: "11px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              {label}
            </span>
          )}
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
      >
        {stagger
          ? (Array.isArray(children) ? children : [children]).map((child, i) => (
              <motion.div key={i} variants={childVariants}>
                {child}
              </motion.div>
            ))
          : (
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          )
        }
      </motion.div>
    </div>
  );
}
