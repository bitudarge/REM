"use client";

import { motion } from "framer-motion";
import { BrainCharacter, getExpression } from "@/components/ui/BrainCharacter";
import { SleepJar } from "@/components/ui/SleepJar";
import { PersonalizedSummaryCard } from "@/components/ui/PersonalizedSummaryCard";
import { useSleepStore } from "@/hooks/useSleepStore";
import { getRestedBaseline, heroEstimates } from "@/lib/sleepModel";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";

function AnimatedScore({ target, color }: { target: number; color: string }) {
  const { value, ref } = useAnimatedCounter(target, 900);
  return (
    <span
      ref={ref as React.RefObject<HTMLSpanElement>}
      style={{ color }}
    >
      {value}
    </span>
  );
}

export function YourResultsSection() {
  const { scores, interpretation, inputs, heroHours, hasSubmitted } = useSleepStore();
  const baseline = getRestedBaseline();

  // Show provisional hero-based scores before full form submission
  const provisional = heroEstimates(heroHours);
  const displayHours = hasSubmitted ? inputs.hoursLastNight : heroHours;
  const displayQuality = hasSubmitted ? inputs.sleepQuality : 6;
  const displayDebt = hasSubmitted ? scores.sleepDebt : 0;

  // Brain expression for the result display
  const expression = hasSubmitted
    ? getExpression(inputs.hoursLastNight)
    : getExpression(heroHours);

  // Severity gradient: 0 (sage, well-rested) → 1 (coral, deprived) based on hours
  const severityPct = Math.max(0, Math.min(1, (8 - displayHours) / 5));

  return (
    <section
      id="your-results"
      className="relative py-20 overflow-hidden"
      style={{ background: "#4a3828" }}
    >
      {/* Severity gradient bar across top */}
      <div className="absolute top-0 left-0 right-0 h-1 overflow-hidden">
        <motion.div
          className="h-full"
          style={{
            background: `linear-gradient(90deg, #5a8a5f 0%, #e8c040 50%, #d95f3b 100%)`,
            width: "100%",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        />
        {/* Marker for user position */}
        <motion.div
          className="absolute top-0 h-full w-0.5 bg-white"
          style={{ left: `${severityPct * 100}%`, boxShadow: "0 0 6px white" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.9 }}
          transition={{ delay: 0.5 }}
        />
      </div>
      {/* Warm dark texture */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, rgba(255,254,249,0.08) 32px)",
          backgroundPositionY: "12px",
        }}
      />

      {/* Decorative elements */}
      <svg className="absolute top-8 left-8 opacity-10 pointer-events-none" width="120" height="80" viewBox="0 0 120 80">
        <path d="M 10 60 Q 60 10 110 40" fill="none" stroke="#f5c5a3" strokeWidth="2" strokeLinecap="round" strokeDasharray="6 4" />
        <circle cx="10" cy="60" r="4" fill="#f5c5a3" />
        <circle cx="110" cy="40" r="3" fill="#f5c5a3" />
      </svg>
      <svg className="absolute bottom-10 right-10 opacity-10 pointer-events-none" width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#d95f3b" strokeWidth="1.5" strokeDasharray="8 4" />
        <circle cx="40" cy="40" r="15" fill="none" stroke="#d95f3b" strokeWidth="1" strokeDasharray="4 3" />
      </svg>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">

        {/* Brain + jar hero */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center gap-4"
          >
            <BrainCharacter sleepHours={displayHours} size={200} animate />

            <p
              className="text-xl"
              style={{ color: "#faf6ef", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
            >
              {hasSubmitted
                ? "Here's how your brain is doing today"
                : "Here's a quick preview based on your slider"}
            </p>

            {!hasSubmitted && (
              <p
                className="text-sm max-w-sm text-center"
                style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
              >
                Fill in your sleep details above for your full personalized story ↑
              </p>
            )}
          </motion.div>
        </div>

        {/* Overall score + jar */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 mb-12">
          {/* Jar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <SleepJar
              hours={displayHours}
              quality={displayQuality}
              sleepDebt={displayDebt}
              size="lg"
              showLabel
            />
          </motion.div>

          {/* Overall score */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
            >
              Overall Wellbeing
            </p>
            <div
              className="text-7xl font-bold tabular-nums mb-2"
              style={{
                fontFamily: "var(--font-display)",
                fontVariationSettings: "'opsz' 144",
              }}
            >
              <AnimatedScore
                target={hasSubmitted ? Math.round(scores.overallWellbeing) : Math.round(provisional.vigilance * 0.7 + provisional.moodStability * 0.3)}
                color="#faf6ef"
              />
            </div>
            <p
              className="text-sm max-w-xs italic leading-relaxed"
              style={{ color: "#9b8c7a" }}
            >
              {hasSubmitted
                ? interpretation.overall
                : `Based on ${heroHours}h of sleep. Add more details for your full picture.`}
            </p>

            {/* Sleep debt pill */}
            {hasSubmitted && scores.sleepDebt > 0 && (
              <motion.div
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full"
                style={{
                  background: "rgba(232,192,64,0.15)",
                  border: "1px solid rgba(232,192,64,0.3)",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <span>⏱</span>
                <span className="text-xs" style={{ color: "#e8c040", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}>
                  ~{scores.sleepDebt}h sleep debt this week
                </span>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Full score cards (only when submitted) */}
        {hasSubmitted ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <PersonalizedSummaryCard
              scores={scores}
              interpretation={interpretation}
              baselineScores={baseline}
              showComparison
            />
          </motion.div>
        ) : (
          // Ghost cards before submission
          <div className="grid grid-cols-2 gap-3 sm:gap-4 opacity-20">
            {["Vigilance", "Memory", "Mood", "Reaction"].map((label) => (
              <div
                key={label}
                className="h-28 rounded-2xl"
                style={{ background: "rgba(255,254,249,0.05)", border: "1px solid rgba(255,254,249,0.08)" }}
              />
            ))}
          </div>
        )}

        {/* Provisional quick scores (before full submission) */}
        {!hasSubmitted && (
          <motion.div
            className="mt-8 grid grid-cols-3 gap-2 sm:gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {[
              { label: "Vigilance", value: provisional.vigilance, color: "#d95f3b" },
              { label: "Mood", value: provisional.moodStability, color: "#d4788a" },
              { label: "Reaction", value: provisional.reactionTime, color: "#5a8a5f" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl p-4 text-center"
                style={{ background: "rgba(255,254,249,0.05)", border: "1px solid rgba(255,254,249,0.08)" }}
              >
                <p className="text-xs mb-1" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                  {item.label}
                </p>
                <p
                  className="text-2xl font-bold"
                  style={{ color: item.color, fontFamily: "var(--font-display)" }}
                >
                  {Math.round(item.value)}
                </p>
                <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,254,249,0.1)" }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: item.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
