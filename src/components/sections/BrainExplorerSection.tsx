"use client";

import { motion } from "framer-motion";
import { BrainExplorer } from "@/components/visualizations/BrainExplorer";
import { useSleepStore } from "@/hooks/useSleepStore";

export function BrainExplorerSection() {
  const { scores } = useSleepStore();

  return (
    <section
      id="brain-explorer"
      className="relative py-20 overflow-hidden"
      style={{ background: "#f5f0e8", borderTop: "1px solid #e8dfd0" }}
    >
      {/* Background texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "8px",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-base mb-3"
            style={{
              color: "#e8c040",
              fontFamily: "var(--font-handwriting)",
              fontWeight: 700,
            }}
          >
            interactive brain map
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold mb-4"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            Brain Explorer
          </h2>
          <p
            className="max-w-lg mx-auto leading-relaxed"
            style={{ color: "#6b5c4a" }}
          >
            Click a brain region to explore how sleep deprivation affects it,
            and see how your own scores compare.
          </p>
        </motion.div>

        {/* Brain explorer */}
        <motion.div
          className="warm-card rounded-2xl p-6 sm:p-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <BrainExplorer scores={scores} />
        </motion.div>
      </div>
    </section>
  );
}
