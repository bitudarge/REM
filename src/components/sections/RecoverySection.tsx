"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSleepStore } from "@/hooks/useSleepStore";
import { getRecoveryScores } from "@/lib/sleepModel";

const RECOVERY_TIPS = [
  {
    title: "Consistency is the foundation",
    body: "Going to bed and waking at the same time every day (yes, even weekends!) strengthens your circadian rhythm more than any other single behavior.",
    color: "#8b6b9a",
    accent: "rgba(139,107,154,0.08)",
  },
  {
    title: "Protect the wind-down window",
    body: "Bright light and stimulating content in the 90 minutes before sleep delays melatonin onset. Dimming screens signals to your brain that sleep is approaching.",
    color: "#3d6fa8",
    accent: "rgba(61,111,168,0.08)",
  },
  {
    title: "Temperature triggers sleep",
    body: "Core body temperature must drop ~1°C to initiate sleep. A cool bedroom (16–19°C / 60–67°F) accelerates this natural cooling process.",
    color: "#5a8a5f",
    accent: "rgba(90,138,95,0.08)",
  },
  {
    title: "Time your caffeine",
    body: "Caffeine has a half-life of roughly 5–7 hours. Coffee at 2pm still has ~50% of its stimulant effect at 7pm, quietly competing with your sleepiness signal.",
    color: "#e8c040",
    accent: "rgba(232,192,64,0.08)",
  },
  {
    title: "Recovery takes time",
    body: "Sleep debt doesn't disappear after one good night. Research suggests 3–5 nights of consistent, full sleep to meaningfully restore baseline cognitive performance.",
    color: "#5a8a5f",
    accent: "rgba(90,138,95,0.08)",
  },
  {
    title: "Patterns beat perfection",
    body: "A slightly late Friday night won't derail you. What matters is the weekly average and consistency across the month. Small, sustainable improvements compound.",
    color: "#d4788a",
    accent: "rgba(212,120,138,0.08)",
  },
];

function RecoveryMetricAnimation({
  label,
  currentScore,
  recoveryScore,
  color,
  showRecovery,
}: {
  label: string;
  currentScore: number;
  recoveryScore: number;
  color: string;
  showRecovery: boolean;
}) {
  const displayScore = showRecovery ? recoveryScore : currentScore;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>{label}</span>
        <motion.span
          key={Math.round(displayScore)}
          className="text-sm font-mono font-bold"
          style={{ color }}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
        >
          {Math.round(displayScore)}
        </motion.span>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
        {/* Recovery potential indicator */}
        {showRecovery && recoveryScore > currentScore && (
          <div
            className="absolute inset-y-0 rounded-full opacity-25"
            style={{
              left: `${currentScore}%`,
              width: `${recoveryScore - currentScore}%`,
              background: color,
            }}
          />
        )}
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          animate={{ width: `${displayScore}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export function RecoverySection() {
  const { scores, inputs, toggleRecovery, showRecovery } = useSleepStore();
  const recoveryScores = getRecoveryScores(inputs);

  return (
    <section id="recovery" className="relative py-24 overflow-hidden" style={{ background: "#faf6ef", borderTop: "1px solid #e8dfd0" }}>
      {/* Subtle notebook lines */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "8px",
        }}
      />

      {/* Background warmth shift when recovery is on */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          background: showRecovery
            ? "radial-gradient(ellipse at 50% 40%, rgba(90,138,95,0.06) 0%, transparent 70%)"
            : "transparent",
        }}
        transition={{ duration: 1 }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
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
            style={{ color: "#5a8a5f", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
          >
            recovery
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold mb-4"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            The path back
          </h2>
          <p className="max-w-xl mx-auto leading-relaxed" style={{ color: "#6b5c4a" }}>
            Recovery is real, gradual, and achievable. It's not about one perfect night.
            It's about consistent patterns over time.
          </p>
        </motion.div>

        {/* Recovery toggle */}
        <motion.div
          className="flex flex-col items-center gap-5 mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <motion.button
            onClick={toggleRecovery}
            className="group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-400 overflow-hidden"
            style={{
              background: showRecovery ? "rgba(90,138,95,0.12)" : "#fffef9",
              border: `1.5px solid ${showRecovery ? "#5a8a5f" : "#d4c9b8"}`,
              boxShadow: showRecovery ? "0 4px 16px rgba(90,138,95,0.18)" : "0 2px 8px rgba(42,33,24,0.06)",
              fontFamily: "var(--font-display)",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={showRecovery ? "on" : "off"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-3 text-base"
                style={{ color: showRecovery ? "#5a8a5f" : "#6b5c4a" }}
              >
                {showRecovery
                  ? "Simulating: you sleep 8h tonight"
                  : "What if I sleep 8 hours tonight?"}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {showRecovery && (
            <motion.p
              className="text-xs italic text-center max-w-sm"
              style={{ color: "#5a8a5f", fontFamily: "var(--font-handwriting)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              This models the partial recovery from a single better night. Full recovery takes several nights.
            </motion.p>
          )}
        </motion.div>

        {/* Metric recovery visualization */}
        <motion.div
          className="warm-card p-8 rounded-3xl mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <RecoveryMetricAnimation
              label="Vigilance"
              currentScore={scores.vigilance}
              recoveryScore={recoveryScores.vigilance}
              color="#d95f3b"
              showRecovery={showRecovery}
            />
            <RecoveryMetricAnimation
              label="Memory"
              currentScore={scores.memory}
              recoveryScore={recoveryScores.memory}
              color="#3d6fa8"
              showRecovery={showRecovery}
            />
            <RecoveryMetricAnimation
              label="Mood Stability"
              currentScore={scores.moodStability}
              recoveryScore={recoveryScores.moodStability}
              color="#d4788a"
              showRecovery={showRecovery}
            />
            <RecoveryMetricAnimation
              label="Reaction Speed"
              currentScore={scores.reactionTime}
              recoveryScore={recoveryScores.reactionTime}
              color="#5a8a5f"
              showRecovery={showRecovery}
            />
          </div>

          {showRecovery && (
            <motion.p
              className="text-center text-xs italic mt-6"
              style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Scores after simulated 8h sleep tonight. Improvement reflects partial, not full recovery.
            </motion.p>
          )}
        </motion.div>

        {/* Recovery tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h3
            className="text-xl font-bold mb-6 text-center"
            style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
          >
            Small patterns, lasting effect
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {RECOVERY_TIPS.map((tip, i) => (
              <motion.div
                key={tip.title}
                className="p-5 rounded-2xl transition-all duration-300"
                style={{
                  background: tip.accent,
                  border: `1px solid ${tip.color}22`,
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ y: -3 }}
              >
                <div
                  className="w-2.5 h-2.5 rounded-full mb-3"
                  style={{ background: tip.color }}
                />
                <h4
                  className="text-sm font-bold mb-2"
                  style={{ color: tip.color, fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
                >
                  {tip.title}
                </h4>
                <p className="text-xs leading-relaxed" style={{ color: "#6b5c4a" }}>{tip.body}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recovery timeline visualization */}
        <motion.div
          className="mt-16 warm-card rounded-3xl p-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h3
            className="text-lg font-bold mb-6 text-center"
            style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
          >
            Recovery timeline
          </h3>

          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-4 top-5 bottom-5 w-px"
              style={{ background: "linear-gradient(180deg, #5a8a5f, #e8c040, #3d6fa8)" }}
            />

            <div className="space-y-8 pl-12">
              {[
                {
                  time: "After 1 good night",
                  icon: "🌱",
                  color: "#5a8a5f",
                  items: ["Mood noticeably better", "Alertness improves", "Partial vigilance recovery"],
                },
                {
                  time: "After 1 week",
                  icon: "🌿",
                  color: "#e8c040",
                  items: ["Memory consolidation restores", "Reaction time normalizes", "Emotional regulation strengthens"],
                },
                {
                  time: "After 1 month",
                  icon: "🌳",
                  color: "#3d6fa8",
                  items: ["Baseline cognitive performance recovered", "Circadian rhythm re-established", "Metabolic markers normalize"],
                },
              ].map((stage, i) => (
                <motion.div
                  key={stage.time}
                  className="relative"
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  {/* Dot on timeline */}
                  <div
                    className="absolute -left-[2.35rem] w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: stage.color, top: "2px" }}
                  />

                  <p
                    className="text-sm font-bold mb-2"
                    style={{ color: stage.color, fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
                  >
                    {stage.time}
                  </p>
                  <ul className="space-y-1">
                    {stage.items.map((item) => (
                      <li
                        key={item}
                        className="text-sm flex items-start gap-2"
                        style={{ color: "#6b5c4a" }}
                      >
                        <span style={{ color: stage.color, marginTop: "2px" }}>✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Matthew Walker pullquote */}
        <motion.div
          className="mt-16 pb-8 max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <blockquote
            className="pl-6 py-1"
            style={{ borderLeft: "3px solid #5a8a5f" }}
          >
            <p
              className="text-2xl lg:text-3xl leading-relaxed"
              style={{
                color: "#2a2118",
                fontFamily: "var(--font-display)",
                fontVariationSettings: "'opsz' 72",
                fontStyle: "italic",
              }}
            >
              "Sleep is the single most effective thing you can do to reset your brain."
            </p>
            <p
              className="mt-3 text-sm"
              style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive" }}
            >
              — Matthew Walker, <em>Why We Sleep</em>
            </p>
          </blockquote>
        </motion.div>
      </div>
    </section>
  );
}
