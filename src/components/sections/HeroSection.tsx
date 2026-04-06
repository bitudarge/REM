"use client";

import { motion } from "framer-motion";
import { BrainCharacter, getExpression } from "@/components/ui/BrainCharacter";
import { SleepSlider } from "@/components/ui/SleepSlider";
import { useSleepStore } from "@/hooks/useSleepStore";

const FEEDBACK_LINES: Record<string, string> = {
  exhausted: "your brain is really struggling right now.",
  tired: "your brain is running on fumes.",
  okay: "your brain is hanging in there.",
  good: "your brain is doing pretty well!",
  great: "your brain is feeling great today! ✨",
};

export function HeroSection() {
  const { heroHours, setHeroHours } = useSleepStore();
  const expression = getExpression(heroHours);
  const feedbackLine = FEEDBACK_LINES[expression];

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden paper-texture"
      style={{ background: "#faf6ef" }}
    >
      {/* Subtle ruled lines in background */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "24px",
        }}
      />

      {/* Decorative doodle elements */}
      <svg
        className="absolute top-12 left-8 opacity-20 pointer-events-none"
        width="60" height="60" viewBox="0 0 60 60"
      >
        <path d="M 10 50 Q 20 10 50 20" fill="none" stroke="#d95f3b" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <circle cx="10" cy="50" r="3" fill="#d95f3b" opacity="0.5" />
      </svg>
      <svg
        className="absolute top-20 right-12 opacity-15 pointer-events-none"
        width="40" height="40" viewBox="0 0 40 40"
      >
        <circle cx="20" cy="20" r="14" fill="none" stroke="#3d6fa8" strokeWidth="2" strokeDasharray="5 3" />
        <circle cx="20" cy="20" r="5" fill="#3d6fa8" opacity="0.3" />
      </svg>
      <svg
        className="absolute bottom-20 left-16 opacity-15 pointer-events-none"
        width="50" height="30" viewBox="0 0 50 30"
      >
        <path d="M 5 25 Q 25 5 45 20" fill="none" stroke="#5a8a5f" strokeWidth="2" strokeLinecap="round" />
        <path d="M 5 25 L 8 18 M 5 25 L 12 24" stroke="#5a8a5f" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center">

        {/* Brain character — floats gently */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-6"
        >
          <BrainCharacter sleepHours={heroHours} size={240} animate />
        </motion.div>

        {/* Handwriting tag */}
        <motion.p
          className="text-base mb-3"
          style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          an interactive sleep data story
        </motion.p>

        {/* Main headline */}
        <motion.h1
          className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4"
          style={{
            color: "#2a2118",
            fontFamily: "var(--font-display)",
            fontVariationSettings: "'opsz' 144",
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          How much did you sleep last night?
        </motion.h1>

        {/* Subhead */}
        <motion.p
          className="text-lg max-w-md mb-8 leading-relaxed"
          style={{ color: "#6b5c4a" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          Adjust the slider and watch your brain respond. Then scroll down to explore what that means.
        </motion.p>

        {/* Slider card */}
        <motion.div
          className="w-full max-w-md warm-card rounded-3xl p-7"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <SleepSlider
            value={heroHours}
            onChange={setHeroHours}
            size="lg"
            label="hours slept"
            showMarkers
          />

          {/* Live feedback line */}
          <motion.p
            key={expression}
            className="text-sm text-center mt-4"
            style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            That's {heroHours}h:{" "}
            <span style={{ color: "#d95f3b" }}>{feedbackLine}</span>
          </motion.p>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="mt-10 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <p
            className="text-sm"
            style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
          >
            Then, tell me about the rest of the week ↓
          </p>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-lg"
            style={{ color: "#d4c9b8" }}
          >
            ↓
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
