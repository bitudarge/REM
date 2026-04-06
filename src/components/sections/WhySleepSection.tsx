"use client";

import { useRef, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { StickyStorySection } from "@/components/ui/StickyStorySection";
import { SleepStageChart } from "@/components/ui/SleepStageChart";
import narrativeData from "@/../public/data/narrative_annotations.json";

const STEP_COLORS = ["#d95f3b", "#3d6fa8", "#8b6b9a", "#e8c040"];

function ChapterVisual({ step }: { step: number }) {
  const color = STEP_COLORS[step] ?? "#d95f3b";

  const bars = [
    { label: "3h sleep", value: 38 },
    { label: "5h sleep", value: 58 },
    { label: "6h sleep", value: 72 },
    { label: "7h sleep", value: 83 },
    { label: "8h sleep", value: 93 },
  ];

  const sleepPhases = [
    { phase: "Light Sleep", role: "Initial encoding", pct: 25, color: "#8b6b9a" },
    { phase: "Slow-Wave Sleep", role: "Declarative memory", pct: 85, color: "#3d6fa8" },
    { phase: "REM Sleep", role: "Emotional memory", pct: 70, color: "#8b6b9a" },
    { phase: "Wakefulness", role: "Active recall", pct: 40, color: "#9b8c7a" },
  ];

  const moodData = [
    { label: "Positive affect", deprived: 30, rested: 82 },
    { label: "Negative affect", deprived: 72, rested: 24 },
    { label: "Mood stability", deprived: 35, rested: 88 },
  ];

  const debtData = [
    { night: "N1", hours: 5 },
    { night: "N2", hours: 5.5 },
    { night: "N3", hours: 6 },
    { night: "N4", hours: 5 },
    { night: "N5", hours: 6 },
  ];

  return (
    <div className="w-full h-full flex items-center">
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="warm-card rounded-2xl p-6 w-full"
        style={{ borderTop: `3px solid ${color}` }}
      >
        {/* Step 0: Vigilance bars */}
        {step === 0 && (
          <div className="space-y-4">
            <p
              className="text-xs uppercase tracking-widest mb-4"
              style={{ color, fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
            >
              vigilance score by sleep hours
            </p>
            {bars.map((bar, i) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs w-20" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                    {bar.label}
                  </span>
                  <span className="text-xs font-mono" style={{ color }}>
                    {bar.value}
                  </span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${bar.value}%` }}
                    transition={{ duration: 0.5, delay: i * 0.07 }}
                  />
                </div>
              </div>
            ))}
            <p className="text-xs italic mt-2" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
              Modeled from research patterns
            </p>
          </div>
        )}

        {/* Step 1: Memory phases */}
        {step === 1 && (
          <div className="space-y-4">
            <p
              className="text-xs uppercase tracking-widest mb-4"
              style={{ color, fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
            >
              memory consolidation by sleep phase
            </p>
            <div className="grid grid-cols-2 gap-3">
              {sleepPhases.map((item, i) => (
                <motion.div
                  key={item.phase}
                  className="p-3 rounded-xl"
                  style={{ background: `${item.color}10`, border: `1px solid ${item.color}22` }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <p className="text-xs font-semibold mb-0.5" style={{ color: item.color, fontFamily: "var(--font-handwriting)" }}>
                    {item.phase}
                  </p>
                  <p className="text-xs mb-2" style={{ color: "#9b8c7a" }}>{item.role}</p>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: item.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.5, delay: i * 0.1 + 0.2 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Mood comparison */}
        {step === 2 && (
          <div className="space-y-4">
            <p
              className="text-xs uppercase tracking-widest mb-4"
              style={{ color, fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
            >
              emotional reactivity: deprived vs rested
            </p>
            {moodData.map((item, i) => (
              <div key={item.label} className="space-y-1">
                <p className="text-xs" style={{ color: "#9b8c7a" }}>{item.label}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs mb-0.5" style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)" }}>deprived</p>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
                      <motion.div className="h-full rounded-full" style={{ background: "#d95f3b" }}
                        initial={{ width: 0 }} animate={{ width: `${item.deprived}%` }}
                        transition={{ duration: 0.5, delay: i * 0.1 }} />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs mb-0.5" style={{ color: "#5a8a5f", fontFamily: "var(--font-handwriting)" }}>rested</p>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
                      <motion.div className="h-full rounded-full" style={{ background: "#5a8a5f" }}
                        initial={{ width: 0 }} animate={{ width: `${item.rested}%` }}
                        transition={{ duration: 0.5, delay: i * 0.1 + 0.2 }} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 3: Debt bars */}
        {step === 3 && (
          <div className="space-y-3">
            <p
              className="text-xs uppercase tracking-widest mb-4"
              style={{ color, fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
            >
              cumulative sleep debt over 5 nights
            </p>
            <div className="flex items-end gap-2 h-32">
              {debtData.map((d, i) => {
                const cumDebt = debtData.slice(0, i + 1).reduce((acc, x) => acc + Math.max(0, 8 - x.hours), 0);
                return (
                  <div key={d.night} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div
                      className="w-full rounded-t-lg"
                      style={{ background: `linear-gradient(0deg, ${color}88, ${color})` }}
                      initial={{ height: 0 }}
                      animate={{ height: `${(cumDebt / 12) * 120}px` }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                    />
                    <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>{d.hours}h</p>
                    <p className="text-xs" style={{ color: "#c4b8a8", fontFamily: "var(--font-mono)", fontSize: "10px" }}>{d.night}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-center" style={{ color, fontFamily: "var(--font-handwriting)", fontWeight: 600 }}>
              Total deficit: {debtData.reduce((acc, d) => acc + Math.max(0, 8 - d.hours), 0).toFixed(1)}h
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function WhySleepSection() {
  const containerRef = useRef<HTMLDivElement>(null!);
  const [showDeprived, setShowDeprived] = useState(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const steps = narrativeData.chapters.map((ch) => ({
    id: ch.id,
    title: ch.title,
    subtitle: ch.subtitle,
    body: ch.bodyText,
    stat: ch.stat,
    statSource: ch.statSource,
  }));

  return (
    <section
      id="why-sleep"
      className="relative"
      style={{ background: "#faf6ef", borderTop: "1px solid #e8dfd0" }}
    >
      {/* Header */}
      <div className="py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p
            className="text-base mb-3"
            style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
          >
            the science
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            Why sleep matters
          </h2>
          <p className="mt-3 max-w-lg mx-auto" style={{ color: "#6b5c4a" }}>
            Four ways that sleep shapes what you think, feel, and remember.
          </p>
        </motion.div>
      </div>

      {/* Sleep Architecture Chart */}
      <motion.div
        className="max-w-3xl mx-auto px-4 sm:px-6 pb-16"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="warm-card rounded-2xl p-6 lg:p-8">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h3
                className="text-lg font-bold"
                style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
              >
                Sleep Architecture
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive" }}>
                What happens across a full night
              </p>
            </div>
            <button
              onClick={() => setShowDeprived((v) => !v)}
              className="px-4 py-1.5 text-xs rounded-lg transition-all duration-200"
              style={{
                background: showDeprived ? "rgba(217,95,59,0.12)" : "#f5f0e8",
                border: `1px solid ${showDeprived ? "#d95f3b55" : "#e8dfd0"}`,
                color: showDeprived ? "#d95f3b" : "#9b8c7a",
                fontFamily: "Caveat, cursive",
              }}
            >
              {showDeprived ? "hide deprived overlay" : "compare: sleep-deprived"}
            </button>
          </div>
          <SleepStageChart showDeprived={showDeprived} />
        </div>
      </motion.div>

      <div ref={containerRef}>
        <StickyStorySection
          steps={steps}
          visual={<ChapterVisual step={0} />}
        />
      </div>
    </section>
  );
}
