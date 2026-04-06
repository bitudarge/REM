"use client";

import { motion } from "framer-motion";
import type { SleepScores, ScoreInterpretation } from "@/types/sleep";

interface ScoreCardProps {
  label: string;
  score: number;
  interpretation: string;
  color: string;
  icon: string;
  delay?: number;
  baselineScore?: number;
}

function ScoreCard({ label, score, interpretation, color, icon, delay = 0, baselineScore }: ScoreCardProps) {
  const diff = baselineScore !== undefined ? Math.round(score - baselineScore) : null;

  return (
    <motion.div
      className="warm-card rounded-2xl p-5 overflow-hidden relative"
      style={{ borderLeft: `4px solid ${color}` }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
          >
            {label}
          </span>
        </div>
        {diff !== null && (
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full"
            style={{
              background: diff >= 0 ? "rgba(90,138,95,0.12)" : "rgba(217,95,59,0.12)",
              color: diff >= 0 ? "#5a8a5f" : "#d95f3b",
              border: `1px solid ${diff >= 0 ? "#5a8a5f33" : "#d95f3b33"}`,
              fontFamily: "var(--font-mono)",
            }}
          >
            {diff > 0 ? "+" : ""}{diff} vs rested
          </span>
        )}
      </div>

      {/* Score + bar */}
      <div className="mb-3">
        <div className="flex items-baseline gap-1 mb-1.5">
          <motion.span
            className="text-4xl font-bold tabular-nums"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 72",
            }}
            key={score}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
          >
            {Math.round(score)}
          </motion.span>
          <span className="text-sm" style={{ color: "#9b8c7a" }}>/100</span>
          {baselineScore !== undefined && (
            <span className="text-xs ml-2" style={{ color: "#c4b8a8" }}>
              baseline {Math.round(baselineScore)}
            </span>
          )}
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: color }}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: delay + 0.2 }}
          />
        </div>
      </div>

      {/* Interpretation */}
      <p className="text-xs leading-relaxed" style={{ color: "#6b5c4a" }}>
        {interpretation}
      </p>
    </motion.div>
  );
}

interface PersonalizedSummaryCardProps {
  scores: SleepScores;
  interpretation: ScoreInterpretation;
  baselineScores?: SleepScores;
  showComparison?: boolean;
}

export function PersonalizedSummaryCard({
  scores,
  interpretation,
  baselineScores,
  showComparison = false,
}: PersonalizedSummaryCardProps) {
  const cards = [
    {
      label: "Vigilance",
      score: scores.vigilance,
      interpretation: interpretation.vigilance,
      color: "#d95f3b",
      icon: "👁",
      baseline: baselineScores?.vigilance,
    },
    {
      label: "Memory",
      score: scores.memory,
      interpretation: interpretation.memory,
      color: "#3d6fa8",
      icon: "🧠",
      baseline: baselineScores?.memory,
    },
    {
      label: "Mood",
      score: scores.moodStability,
      interpretation: interpretation.moodStability,
      color: "#d4788a",
      icon: "💙",
      baseline: baselineScores?.moodStability,
    },
    {
      label: "Reaction",
      score: scores.reactionTime,
      interpretation: interpretation.reactionTime,
      color: "#5a8a5f",
      icon: "⚡",
      baseline: baselineScores?.reactionTime,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Score cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <ScoreCard
            key={card.label}
            label={card.label}
            score={card.score}
            interpretation={card.interpretation}
            color={card.color}
            icon={card.icon}
            delay={i * 0.08}
            baselineScore={showComparison ? card.baseline : undefined}
          />
        ))}
      </div>

      {/* Sleep debt callout */}
      <motion.div
        className="postit rounded-lg p-4 mx-auto max-w-xs"
        initial={{ opacity: 0, rotate: -1 }}
        animate={{ opacity: 1, rotate: -1.2 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <p
          className="text-sm text-center"
          style={{ color: "#6b5c4a", fontFamily: "var(--font-handwriting)" }}
        >
          ⏱ Sleep debt: ~<strong>{scores.sleepDebt}h</strong> over 4 nights
        </p>
        <p className="text-xs text-center mt-1" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
          {interpretation.sleepDebt.split(".")[0] + "."}
        </p>
      </motion.div>

      <p className="text-xs text-center italic" style={{ color: "#c4b8a8" }}>
        Modeled estimates for educational purposes. Not a medical assessment.
      </p>
    </div>
  );
}
