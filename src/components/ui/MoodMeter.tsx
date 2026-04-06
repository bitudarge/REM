"use client";

import { motion } from "framer-motion";

interface MoodMeterProps {
  score: number; // 0–100
  label?: string;
  size?: "sm" | "md" | "lg";
}

const MOOD_LABELS = [
  { max: 20, label: "Very low", emoji: "😶", color: "#d95f3b" },
  { max: 40, label: "Low", emoji: "😕", color: "#c8873a" },
  { max: 60, label: "Moderate", emoji: "😐", color: "#e8c040" },
  { max: 80, label: "Good", emoji: "🙂", color: "#8ba86a" },
  { max: 100, label: "Stable", emoji: "😊", color: "#5a8a5f" },
];

function getMoodInfo(score: number) {
  return MOOD_LABELS.find((m) => score <= m.max) ?? MOOD_LABELS[MOOD_LABELS.length - 1];
}

export function MoodMeter({ score, label = "Mood Stability", size = "md" }: MoodMeterProps) {
  const mood = getMoodInfo(score);
  const segments = 16;
  const filled = Math.round((score / 100) * segments);

  const segH = size === "sm" ? "h-2" : size === "lg" ? "h-4" : "h-3";
  const gap = size === "sm" ? "gap-0.5" : "gap-1";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-medium uppercase tracking-widest"
          style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
        >
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm">{mood.emoji}</span>
          <span className="text-xs font-semibold" style={{ color: mood.color, fontFamily: "var(--font-handwriting)" }}>
            {mood.label}
          </span>
        </div>
      </div>

      <div className={`flex ${gap}`}>
        {Array.from({ length: segments }).map((_, i) => {
          const isFilled = i < filled;
          const segPct = i / segments;
          let color: string;
          if (segPct < 0.3) color = "#d95f3b";
          else if (segPct < 0.5) color = "#c8873a";
          else if (segPct < 0.65) color = "#e8c040";
          else if (segPct < 0.8) color = "#8ba86a";
          else color = "#5a8a5f";

          return (
            <motion.div
              key={i}
              className={`flex-1 rounded-full ${segH}`}
              animate={{
                backgroundColor: isFilled ? color : "#e8dfd0",
                opacity: isFilled ? 1 : 0.5,
              }}
              transition={{ duration: 0.3, delay: i * 0.015 }}
            />
          );
        })}
      </div>

      <div className="text-right">
        <span className="text-xs font-mono" style={{ color: "#c4b8a8" }}>
          {Math.round(score)}/100
        </span>
      </div>
    </div>
  );
}
