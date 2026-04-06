"use client";

import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export function ProgressBar() {
  const [rawProgress, setRawProgress] = useState(0);
  const spring = useSpring(0, { stiffness: 200, damping: 30 });

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      setRawProgress(scrollTop / docHeight);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    spring.set(rawProgress);
  }, [rawProgress, spring]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-[200] h-0.5 origin-left pointer-events-none"
      style={{
        background: "#d95f3b",
        scaleX: spring,
        transformOrigin: "0%",
      }}
    />
  );
}
