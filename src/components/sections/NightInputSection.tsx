"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SleepJar } from "@/components/ui/SleepJar";
import { useSleepStore } from "@/hooks/useSleepStore";
import type { SleepInputs } from "@/types/sleep";

// ─── Night Picker ─────────────────────────────────────────────────────────────

function NightPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <p
        className="text-xs text-center uppercase tracking-widest"
        style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
      >
        {label}
      </p>

      <div className="flex items-center gap-3">
        <motion.button
          onClick={() => onChange(Math.max(2, value - 0.5))}
          className="w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold transition-colors"
          style={{
            background: "#e8dfd0",
            color: "#6b5c4a",
            border: "1px solid #d4c9b8",
          }}
          whileTap={{ scale: 0.88 }}
          whileHover={{ background: "#d4c9b8" }}
        >
          −
        </motion.button>

        <motion.span
          key={value}
          className="text-2xl font-bold tabular-nums min-w-[3rem] text-center"
          style={{
            color: "#2a2118",
            fontFamily: "var(--font-display)",
            fontVariationSettings: "'opsz' 72",
          }}
          initial={{ scale: 1.15, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          {value}h
        </motion.span>

        <motion.button
          onClick={() => onChange(Math.min(12, value + 0.5))}
          className="w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold transition-colors"
          style={{
            background: "#e8dfd0",
            color: "#6b5c4a",
            border: "1px solid #d4c9b8",
          }}
          whileTap={{ scale: 0.88 }}
          whileHover={{ background: "#d4c9b8" }}
        >
          +
        </motion.button>
      </div>

      <SleepJar hours={value} size="sm" showLabel={false} />
    </div>
  );
}

// ─── Rating Pill Row ──────────────────────────────────────────────────────────

function RatingRow({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
  color = "#d95f3b",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  color?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: color ?? "#d95f3b", opacity: 0.7 }} />
        <p className="text-sm font-medium" style={{ color: "#6b5c4a", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}>
          {label}
        </p>
        <span className="ml-auto text-sm font-bold font-mono" style={{ color }}>
          {value}
        </span>
      </div>
      {/* Scrollable horizontally on narrow screens */}
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
        {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((v) => (
          <motion.button
            key={v}
            onClick={() => onChange(v)}
            className="flex-shrink-0 h-9 rounded-lg text-xs font-medium transition-all duration-150"
            style={{
              width: 36,
              background: v <= value ? `${color}22` : "#f5f0e8",
              border: `1px solid ${v <= value ? color + "55" : "#e8dfd0"}`,
              color: v <= value ? color : "#c4b8a8",
            }}
            whileTap={{ scale: 0.9 }}
          >
            {v}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export function NightInputSection() {
  const { heroHours, submitForm } = useSleepStore();
  const [showExtras, setShowExtras] = useState(false);

  const [form, setForm] = useState<SleepInputs>({
    hoursLastNight: heroHours,
    sleepQuality: 6,
    night1Hours: 7,
    night2Hours: 6.5,
    night3Hours: 7,
    stressLevel: 5,
    caffeineIntake: 2,
    bedtimeConsistency: 6,
  });

  // Keep hoursLastNight in sync with hero slider
  useEffect(() => {
    setForm((prev) => ({ ...prev, hoursLastNight: heroHours }));
  }, [heroHours]);

  function update<K extends keyof SleepInputs>(key: K, value: SleepInputs[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit() {
    submitForm(form);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section
      id="night-input"
      className="relative py-16 overflow-hidden"
      style={{ background: "#fffef9", borderTop: "1px solid #e8dfd0" }}
    >
      {/* Subtle graph-paper background */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#e8dfd0 1px, transparent 1px), linear-gradient(90deg, #e8dfd0 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Decorative corner element */}
      <svg
        className="absolute top-4 right-4 opacity-20 pointer-events-none"
        width="80" height="80" viewBox="0 0 80 80"
      >
        <path d="M 10 70 L 10 10 L 70 10" fill="none" stroke="#d95f3b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="10" cy="10" r="4" fill="#d95f3b" opacity="0.6" />
        <path d="M 25 10 L 25 55" fill="none" stroke="#e8dfd0" strokeWidth="1" />
        <path d="M 40 10 L 40 40" fill="none" stroke="#e8dfd0" strokeWidth="1" />
        <path d="M 55 10 L 55 25" fill="none" stroke="#e8dfd0" strokeWidth="1" />
      </svg>

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p
            className="text-xl mb-2"
            style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
          >
            And how about the rest of the week?
          </p>
          <p className="text-sm" style={{ color: "#9b8c7a" }}>
            Sleep debt builds over days. Let's see your past 3 nights too.
          </p>

          {/* Contextual annotation based on heroHours */}
          <motion.p
            key={
              heroHours < 5 ? "rough" :
              heroHours < 6 ? "below" :
              heroHours < 7 ? "almost" :
              heroHours <= 9 ? "sweet" : "rested"
            }
            className="text-sm mt-3 italic"
            style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive", fontSize: "1rem" }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {heroHours < 5
              ? "that's rough"
              : heroHours < 6
              ? "below the threshold"
              : heroHours < 7
              ? "almost there"
              : heroHours <= 9
              ? "the sweet spot ✓"
              : "well-rested!"}
          </motion.p>
        </motion.div>

        {/* 3-night pickers */}
        <motion.div
          className="warm-card rounded-3xl p-5 sm:p-8 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          {/* Last night (from hero, read-only display) */}
          <div className="text-center mb-6 pb-5" style={{ borderBottom: "1px solid #e8dfd0" }}>
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
            >
              Last night (from above)
            </p>
            <div className="flex items-center justify-center gap-4">
              <SleepJar hours={form.hoursLastNight} quality={form.sleepQuality} size="md" showLabel />
              <div className="text-left">
                <p
                  className="text-3xl font-bold"
                  style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
                >
                  {form.hoursLastNight}h
                </p>
                <p className="text-xs" style={{ color: "#9b8c7a" }}>
                  Update with the slider above ↑
                </p>
              </div>
            </div>
          </div>

          {/* 3 night pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <NightPicker
              label="2 nights ago"
              value={form.night1Hours}
              onChange={(v) => update("night1Hours", v)}
            />
            <NightPicker
              label="3 nights ago"
              value={form.night2Hours}
              onChange={(v) => update("night2Hours", v)}
            />
            <NightPicker
              label="4 nights ago"
              value={form.night3Hours}
              onChange={(v) => update("night3Hours", v)}
            />
          </div>
        </motion.div>

        {/* Optional extras */}
        <motion.div
          className="warm-card rounded-2xl overflow-hidden mb-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <button
            onClick={() => setShowExtras(!showExtras)}
            className="w-full flex items-center justify-between px-6 py-4 text-left transition-colors hover:bg-nb-border/30"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-sm" style={{ background: "#d4c9b8" }} />
              <p
                className="text-sm font-semibold"
                style={{ color: "#6b5c4a", fontFamily: "var(--font-handwriting)" }}
              >
                A few more things (optional, for better results)
              </p>
            </div>
            <motion.span
              animate={{ rotate: showExtras ? 180 : 0 }}
              style={{ color: "#9b8c7a" }}
              className="text-sm"
            >
              ↓
            </motion.span>
          </button>

          <AnimatePresence>
            {showExtras && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-6 space-y-5" style={{ borderTop: "1px solid #e8dfd0" }}>
                  <div className="pt-4" />
                  <RatingRow
                    label="Sleep quality"
                    value={form.sleepQuality}
                    onChange={(v) => update("sleepQuality", v)}
                    color="#8b6b9a"
                  />
                  <RatingRow
                    label="Stress level going into sleep"
                    value={form.stressLevel}
                    onChange={(v) => update("stressLevel", v)}
                    color="#d95f3b"
                  />
                  <RatingRow
                    label="Bedtime consistency"
                    value={form.bedtimeConsistency}
                    onChange={(v) => update("bedtimeConsistency", v)}
                    color="#5a8a5f"
                  />
                  <RatingRow
                    label="Caffeine today (cups)"
                    value={form.caffeineIntake}
                    onChange={(v) => update("caffeineIntake", v)}
                    min={0}
                    max={8}
                    color="#e8c040"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* CTA */}
        <motion.button
          onClick={handleSubmit}
          className="w-full py-4 rounded-2xl font-bold text-base text-white relative overflow-hidden group"
          style={{
            background: "#d95f3b",
            boxShadow: "0 4px 20px rgba(217,95,59,0.3)",
            fontFamily: "var(--font-display)",
            fontVariationSettings: "'opsz' 72",
          }}
          whileHover={{ scale: 1.01, boxShadow: "0 6px 28px rgba(217,95,59,0.4)" }}
          whileTap={{ scale: 0.99 }}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {/* Shimmer */}
          <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <span className="relative z-10">See your brain story →</span>
        </motion.button>

        <p className="text-xs text-center mt-3" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
          Your data stays in this browser. Nothing is stored or shared.
        </p>
      </div>
    </section>
  );
}
