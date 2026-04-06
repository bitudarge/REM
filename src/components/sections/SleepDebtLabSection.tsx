"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSleepStore } from "@/hooks/useSleepStore";
import { HeatmapLab } from "@/components/visualizations/HeatmapLab";
import { SleepDebtTimeline } from "@/components/visualizations/SleepDebtTimeline";
import pvtData from "@/../public/data/pvt_data.json";

// ─── Animated Scatterplot ─────────────────────────────────────────────────────

function ParticipantScatter({ userHours, userVigilance }: { userHours: number; userVigilance: number }) {
  const participants = pvtData.simulatedParticipants;

  return (
    <div className="relative w-full" style={{ paddingBottom: "60%" }}>
      <div className="absolute inset-0">
        <svg viewBox="0 0 300 180" className="w-full h-full overflow-visible">
          {/* Grid */}
          {[0, 25, 50, 75, 100].map((v) => (
            <line
              key={v}
              x1="30" y1={160 - (v / 100) * 140}
              x2="290" y2={160 - (v / 100) * 140}
              stroke="#e8dfd0"
              strokeWidth="1"
            />
          ))}
          {[3, 5, 7, 9].map((h) => (
            <line
              key={h}
              x1={30 + ((h - 3) / 7) * 260} y1="20"
              x2={30 + ((h - 3) / 7) * 260} y2="160"
              stroke="#e8dfd0"
              strokeWidth="1"
            />
          ))}

          {/* Dataset participants */}
          {participants.map((p, i) => {
            const x = 30 + ((p.hours - 3) / 7) * 260;
            const y = 160 - (p.vigilance / 100) * 140;
            return (
              <motion.circle
                key={p.id}
                cx={x} cy={y} r={4}
                fill="rgba(61,111,168,0.4)"
                stroke="rgba(61,111,168,0.25)"
                strokeWidth={1}
                initial={{ opacity: 0, r: 0 }}
                animate={{ opacity: 0.7, r: 4 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
              />
            );
          })}

          {/* User dot */}
          {(() => {
            const ux = 30 + ((userHours - 3) / 7) * 260;
            const uy = 160 - (userVigilance / 100) * 140;
            return (
              <>
                <motion.circle
                  cx={ux} cy={uy} r={10}
                  fill="none"
                  stroke="rgba(217,95,59,0.35)"
                  strokeWidth={1.5}
                  initial={{ r: 0 }}
                  animate={{ r: [8, 14, 8] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <circle cx={ux} cy={uy} r={6}
                  fill="#d95f3b"
                  style={{ filter: "drop-shadow(0 1px 4px rgba(217,95,59,0.5))" }}
                />
                <text x={ux + 10} y={uy - 6} fontSize="9" fill="#6b5c4a" fontWeight="600" fontFamily="Caveat, cursive">You</text>
              </>
            );
          })()}

          {/* Trend line */}
          <line x1="30" y1="130" x2="290" y2="25"
            stroke="rgba(107,92,74,0.15)"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {/* Axes labels */}
          <text x="160" y="178" textAnchor="middle" fontSize="8" fill="#9b8c7a" fontFamily="Caveat, cursive">
            HOURS OF SLEEP
          </text>
          <text x="10" y="90" textAnchor="middle" fontSize="8" fill="#9b8c7a" fontFamily="Caveat, cursive"
            transform="rotate(-90, 10, 90)">
            VIGILANCE
          </text>

          {[3, 5, 7, 9].map((h) => (
            <text
              key={h}
              x={30 + ((h - 3) / 7) * 260}
              y="170"
              textAnchor="middle"
              fontSize="7"
              fill="#9b8c7a"
              fontFamily="Caveat, cursive"
            >
              {h}h
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

// ─── Before/After Toggle ──────────────────────────────────────────────────────

function BeforeAfterToggle() {
  const [mode, setMode] = useState<"restricted" | "normal">("restricted");

  const conditions = {
    restricted: {
      label: "Restricted sleep (5h/night × 5 days)",
      metrics: [
        { label: "Vigilance", value: 54, color: "#d95f3b" },
        { label: "Memory", value: 48, color: "#d95f3b" },
        { label: "Mood stability", value: 42, color: "#d4788a" },
        { label: "Reaction speed", value: 58, color: "#e8c040" },
      ],
    },
    normal: {
      label: "Normal sleep (8h/night)",
      metrics: [
        { label: "Vigilance", value: 93, color: "#5a8a5f" },
        { label: "Memory", value: 90, color: "#5a8a5f" },
        { label: "Mood stability", value: 88, color: "#5a8a5f" },
        { label: "Reaction speed", value: 91, color: "#5a8a5f" },
      ],
    },
  };

  const current = conditions[mode];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 p-1 rounded-xl w-fit" style={{ background: "#f0ebe3" }}>
        {(["restricted", "normal"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="px-4 py-2 text-xs font-medium transition-all duration-200"
            style={{
              borderRadius: 999,
              background: mode === m
                ? m === "restricted" ? "#d95f3b" : "#5a8a5f"
                : "transparent",
              color: mode === m ? "#fff" : "#9b8c7a",
              fontFamily: "var(--font-handwriting)",
            }}
          >
            {m === "restricted" ? "Sleep restricted" : "Well rested"}
          </button>
        ))}
      </div>

      <p className="text-xs italic" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>{current.label}</p>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          className="space-y-3"
          initial={{ opacity: 0, x: mode === "normal" ? 10 : -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {current.metrics.map((m, i) => (
            <div key={m.label}>
              <div className="flex justify-between mb-1">
                <span className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>{m.label}</span>
                <span className="text-xs font-mono font-bold" style={{ color: m.color }}>{m.value}</span>
              </div>
              <div className="h-2 rounded-full" style={{ background: "#e8dfd0" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: m.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${m.value}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export function SleepDebtLabSection() {
  const { inputs, scores, heroHours, hasSubmitted } = useSleepStore();
  const displayHours = hasSubmitted ? inputs.hoursLastNight : heroHours;

  return (
    <section id="data-lab" className="relative py-24 overflow-hidden" style={{ background: "#faf6ef", borderTop: "1px solid #e8dfd0" }}>
      {/* Subtle notebook lines */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "8px",
        }}
      />

      {/* Decorative doodle */}
      <svg className="absolute top-8 left-8 opacity-15 pointer-events-none" width="80" height="50" viewBox="0 0 80 50">
        <path d="M 10 40 Q 40 10 70 25" fill="none" stroke="#e8c040" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
        <circle cx="10" cy="40" r="2.5" fill="#e8c040" />
        <text x="30" y="18" fontSize="9" fill="#e8c040" fontFamily="Caveat" opacity="0.9">data lab!</text>
      </svg>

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
            style={{ color: "#e8c040", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
          >
            experimental lab
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold mb-4"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            Sleep Debt Lab
          </h2>
          <p className="max-w-xl mx-auto leading-relaxed" style={{ color: "#6b5c4a" }}>
            Explore the data. See how sleep hours and stress interact, how debt accumulates,
            and how different conditions compare.
          </p>
        </motion.div>

        {/* Top row: Heatmap + Scatter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8 mb-5 lg:mb-8">
          {/* Heatmap */}
          <motion.div
            className="warm-card p-4 sm:p-6 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <HeatmapLab userInputs={hasSubmitted ? inputs : {
              hoursLastNight: displayHours,
              sleepQuality: 6,
              night1Hours: 7,
              night2Hours: 7,
              night3Hours: 7,
              stressLevel: 5,
              caffeineIntake: 2,
              bedtimeConsistency: 6,
            }} />
          </motion.div>

          {/* Scatter */}
          <motion.div
            className="warm-card p-4 sm:p-6 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="mb-4">
              <h4
                className="text-sm font-bold"
                style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
              >
                Sleep–Vigilance Scatter
              </h4>
              <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                Simulated dataset · Your position highlighted
              </p>
            </div>
            <ParticipantScatter
              userHours={displayHours}
              userVigilance={scores.vigilance}
            />
            <p className="text-xs italic mt-2" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
              Data: simulated from research patterns
            </p>
          </motion.div>
        </div>

        {/* Bottom row: Timeline + Before/After */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8">
          {/* Debt timeline */}
          <motion.div
            className="warm-card p-4 sm:p-6 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="mb-4">
              <h4
                className="text-sm font-bold"
                style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
              >
                Your 4-night sleep history
              </h4>
              <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                Debt accumulation over time
              </p>
            </div>
            <SleepDebtTimeline inputs={hasSubmitted ? inputs : {
              hoursLastNight: displayHours,
              sleepQuality: 6,
              night1Hours: 7,
              night2Hours: 6.5,
              night3Hours: 7,
              stressLevel: 5,
              caffeineIntake: 2,
              bedtimeConsistency: 6,
            }} />
          </motion.div>

          {/* Before/After */}
          <motion.div
            className="warm-card p-4 sm:p-6 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="mb-4">
              <h4
                className="text-sm font-bold"
                style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
              >
                Before &amp; After
              </h4>
              <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                Restricted vs adequate sleep
              </p>
            </div>
            <BeforeAfterToggle />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
