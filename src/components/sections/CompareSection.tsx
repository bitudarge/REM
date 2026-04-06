"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSleepStore } from "@/hooks/useSleepStore";
import { CompareChart, RadarChart, LollipopChart } from "@/components/visualizations/CompareChart";
import { getRestedBaseline, getRecoveryScores } from "@/lib/sleepModel";
import sleepStats from "@/../public/data/sleep_stats.json";

// ─── Percentile Strip ─────────────────────────────────────────────────────────

function PercentileStrip({ userHours }: { userHours: number }) {
  const dist = sleepStats.populationSleepDistribution.data;
  const nearest = dist.reduce((prev, curr) =>
    Math.abs(curr.hours - userHours) < Math.abs(prev.hours - userHours) ? curr : prev
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p
          className="text-xs uppercase tracking-widest"
          style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
        >
          Your sleep vs the population
        </p>
        <span className="text-xs font-mono font-bold" style={{ color: "#3d6fa8" }}>
          ~{nearest.percentile}th percentile
        </span>
      </div>

      <div className="relative h-4 rounded-full overflow-hidden">
        {/* Warm distribution gradient */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, #d95f3b 0%, #d4788a 15%, #e8c040 35%, #5a8a5f 65%, #3d6fa8 100%)",
          }}
        />

        {/* User marker */}
        <motion.div
          className="absolute top-0 h-full w-0.5"
          style={{
            left: `${nearest.percentile}%`,
            background: "#2a2118",
            boxShadow: "0 0 6px rgba(42,33,24,0.5), 0 0 12px rgba(42,33,24,0.25)",
          }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="flex items-center justify-between text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
        <span>3h</span>
        <span style={{ color: "#5a8a5f" }}>7–9h optimal</span>
        <span>10h+</span>
      </div>

      <p className="text-sm leading-relaxed" style={{ color: "#6b5c4a" }}>
        With{" "}
        <span className="font-bold" style={{ color: "#2a2118" }}>{userHours} hours</span>,
        you sleep{" "}
        <span className="font-semibold" style={{ color: nearest.percentile >= 50 ? "#5a8a5f" : "#d95f3b" }}>
          {nearest.percentile >= 50 ? "more" : "less"} than approximately{" "}
          {nearest.percentile >= 50 ? nearest.percentile : 100 - nearest.percentile}%
        </span>{" "}
        of the surveyed population.
      </p>
    </div>
  );
}

export function CompareSection() {
  const { scores, inputs, hasSubmitted, heroHours } = useSleepStore();
  const baseline = getRestedBaseline();
  const recoveryScores = getRecoveryScores(inputs);
  const [showRecovery, setShowRecovery] = useState(false);
  const [activeView, setActiveView] = useState<"bars" | "radar">("bars");

  const displayHours = hasSubmitted ? inputs.hoursLastNight : heroHours;

  return (
    <section id="compare" className="relative py-24 overflow-hidden" style={{ background: "#fffef9", borderTop: "1px solid #e8dfd0" }}>
      {/* Subtle notebook lines */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "8px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-base mb-3"
            style={{ color: "#3d6fa8", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
          >
            comparison
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold mb-4"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            How you compare
          </h2>
          <p className="max-w-xl mx-auto leading-relaxed" style={{ color: "#6b5c4a" }}>
            Your sleep against the recommended baseline, population data, and what
            recovery might look like.
          </p>
        </motion.div>

        {/* Percentile strip */}
        <motion.div
          className="warm-card p-6 rounded-2xl mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <PercentileStrip userHours={displayHours} />
        </motion.div>

        {/* Chart section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main chart */}
          <motion.div
            className="lg:col-span-2 warm-card p-6 rounded-2xl"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {/* View toggle */}
            <div className="flex items-center justify-between mb-6">
              <h3
                className="text-sm font-bold"
                style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
              >
                Score comparison
              </h3>
              <div className="flex items-center gap-2">
                {["bars", "radar"].map((view) => (
                  <button
                    key={view}
                    onClick={() => setActiveView(view as "bars" | "radar")}
                    className="px-3 py-1 text-xs rounded-lg transition-all duration-200"
                    style={{
                      background: activeView === view ? "rgba(61,111,168,0.12)" : "#f5f0e8",
                      color: activeView === view ? "#3d6fa8" : "#9b8c7a",
                      border: `1px solid ${activeView === view ? "rgba(61,111,168,0.3)" : "#e8dfd0"}`,
                      fontFamily: "var(--font-handwriting)",
                    }}
                  >
                    {view === "bars" ? "Bar chart" : "Radar"}
                  </button>
                ))}

                <button
                  onClick={() => setShowRecovery(!showRecovery)}
                  className="px-3 py-1 text-xs rounded-lg transition-all duration-200"
                  style={{
                    background: showRecovery ? "rgba(90,138,95,0.12)" : "#f5f0e8",
                    color: showRecovery ? "#5a8a5f" : "#9b8c7a",
                    border: `1px solid ${showRecovery ? "rgba(90,138,95,0.3)" : "#e8dfd0"}`,
                    fontFamily: "var(--font-handwriting)",
                  }}
                >
                  +recovery
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeView === "bars" ? (
                <motion.div key="bars" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <CompareChart
                    userScores={scores}
                    baselineScores={baseline}
                    recoveryScores={recoveryScores}
                    showRecovery={showRecovery}
                  />
                </motion.div>
              ) : (
                <motion.div key="radar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <RadarChart userScores={scores} baselineScores={baseline} />
                </motion.div>
              )}
            </AnimatePresence>

            {!hasSubmitted && (
              <p className="text-xs text-center mt-4 italic" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
                Using default inputs. Complete the form above for your personalized comparison!
              </p>
            )}
          </motion.div>

          {/* Right panel */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {/* Country comparisons */}
            <div className="warm-card p-5 rounded-2xl">
              <LollipopChart />
            </div>

            {/* 8-hour scenario */}
            {showRecovery && (
              <motion.div
                className="p-5 rounded-2xl"
                style={{ background: "rgba(90,138,95,0.07)", border: "1px solid rgba(90,138,95,0.2)" }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p
                  className="text-xs uppercase tracking-widest mb-3"
                  style={{ color: "#5a8a5f", fontFamily: "var(--font-handwriting)" }}
                >
                  If you slept 8h tonight
                </p>
                {[
                  { label: "Vigilance", score: recoveryScores.vigilance, color: "#d95f3b" },
                  { label: "Memory", score: recoveryScores.memory, color: "#3d6fa8" },
                  { label: "Mood", score: recoveryScores.moodStability, color: "#d4788a" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 mb-2">
                    <span className="text-xs w-16" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>{item.label}</span>
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: "#e8dfd0" }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: item.color, width: `${item.score}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.score}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="text-xs font-mono font-bold" style={{ color: item.color }}>
                      {Math.round(item.score)}
                    </span>
                  </div>
                ))}
                <p className="text-xs italic mt-2" style={{ color: "#5a8a5f", fontFamily: "var(--font-handwriting)" }}>
                  Recovery is gradual. Real improvement takes multiple nights.
                </p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
