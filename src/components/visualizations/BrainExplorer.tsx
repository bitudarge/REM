"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SleepScores } from "@/types/sleep";

interface Region {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  sleepEffect: string;
  researchNote: string;
  color: string;
  metricKey: keyof SleepScores;
  labelX: number;
  labelY: number;
}

const BRAIN_REGIONS: Region[] = [
  {
    id: "prefrontal",
    label: "Prefrontal Cortex",
    subtitle: "Attention & Decision-Making",
    description:
      "The brain's executive hub — responsible for focus, impulse control, planning, and complex decisions. Among the first regions to degrade under sleep deprivation.",
    sleepEffect:
      "Sleep loss reduces PFC activity, making it harder to concentrate, filter distractions, and think clearly.",
    researchNote:
      "fMRI studies show reduced PFC activation after 24h of sleep deprivation, particularly in attentional control regions.",
    color: "#d95f3b",
    metricKey: "vigilance",
    labelX: 200,
    labelY: 80,
  },
  {
    id: "hippocampus",
    label: "Hippocampus",
    subtitle: "Learning & Memory",
    description:
      "Deep within the medial temporal lobe, the hippocampus converts experiences into lasting memories. Sleep — especially slow-wave sleep — is essential for this consolidation process.",
    sleepEffect:
      "Sleep deprivation impairs the hippocampus's ability to encode new memories and replay them during consolidation.",
    researchNote:
      "~40% reduction in hippocampal encoding activity after one sleepless night (Walker & Stickgold, 2004).",
    color: "#3d6fa8",
    metricKey: "memory",
    labelX: 240,
    labelY: 190,
  },
  {
    id: "amygdala",
    label: "Amygdala",
    subtitle: "Emotional Regulation",
    description:
      "The amygdala detects emotional salience — threats, rewards, social signals. Normally kept in check by the prefrontal cortex, it becomes overactive under sleep loss.",
    sleepEffect:
      "The prefrontal-amygdala regulatory circuit weakens. Negative stimuli feel more intense. Emotional regulation becomes harder.",
    researchNote:
      "~60% greater amygdala response to negative images in sleep-deprived subjects (Yoo et al., 2007).",
    color: "#d4788a",
    metricKey: "moodStability",
    labelX: 155,
    labelY: 215,
  },
];

interface BrainExplorerProps {
  scores?: SleepScores;
}

export function BrainExplorer({ scores }: BrainExplorerProps) {
  const [activeRegion, setActiveRegion] = useState<Region | null>(null);

  function getRegionOpacity(region: Region): number {
    if (!scores) return 0.5;
    const score = scores[region.metricKey] as number;
    return Math.max(0.2, score / 100);
  }

  return (
    <div className="relative w-full flex flex-col lg:flex-row items-center gap-10">
      {/* SVG Brain */}
      <div className="relative flex-shrink-0">
        <svg
          viewBox="0 0 400 320"
          width="360"
          height="290"
          className="w-full max-w-sm lg:max-w-md"
        >
          <defs>
            {BRAIN_REGIONS.map((region) => (
              <radialGradient key={`grad-${region.id}`} id={`grad-${region.id}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={region.color} stopOpacity="0.7" />
                <stop offset="100%" stopColor={region.color} stopOpacity="0.05" />
              </radialGradient>
            ))}
            <filter id="warm-shadow">
              <feDropShadow dx="1" dy="2" stdDeviation="3" floodColor="#d4a87a" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Brain outline */}
          <path
            d="M 200 40
               C 260 30, 330 60, 355 110
               C 375 150, 370 190, 360 220
               C 345 260, 310 285, 270 295
               C 240 305, 210 300, 200 298
               C 190 300, 160 305, 130 295
               C 90 285, 55 260, 40 220
               C 30 190, 25 150, 45 110
               C 70 60, 140 30, 200 40 Z"
            fill="#faf6ef"
            stroke="#d4c9b8"
            strokeWidth="2"
            filter="url(#warm-shadow)"
          />

          {/* Brain fold lines */}
          <path d="M 200 60 C 240 55, 290 80, 310 120" fill="none" stroke="#e8dfd0" strokeWidth="1.5" />
          <path d="M 150 70 C 120 90, 90 130, 80 170" fill="none" stroke="#e8dfd0" strokeWidth="1.5" />
          <path d="M 250 70 C 290 100, 320 150, 310 200" fill="none" stroke="#e8dfd0" strokeWidth="1.5" />
          <path d="M 200 100 C 220 110, 250 130, 260 160" fill="none" stroke="#e8dfd0" strokeWidth="1" />
          <path d="M 130 140 C 140 160, 155 180, 170 195" fill="none" stroke="#e8dfd0" strokeWidth="1" />
          <path d="M 200 200 C 230 215, 260 225, 280 240" fill="none" stroke="#e8dfd0" strokeWidth="1" />

          {/* Prefrontal Cortex */}
          <motion.g
            className="cursor-pointer"
            onClick={() => setActiveRegion(activeRegion?.id === "prefrontal" ? null : BRAIN_REGIONS[0])}
            whileHover={{ scale: 1.02 }}
          >
            <motion.ellipse
              cx="210" cy="95" rx="75" ry="55"
              fill={`url(#grad-prefrontal)`}
              animate={{ opacity: activeRegion?.id === "prefrontal" ? 0.9 : getRegionOpacity(BRAIN_REGIONS[0]) * 0.65 }}
              transition={{ duration: 0.3 }}
            />
            <motion.ellipse
              cx="210" cy="95" rx="62" ry="44"
              fill="none"
              stroke="#d95f3b"
              strokeWidth="1.5"
              strokeDasharray="5 3"
              animate={{ opacity: activeRegion?.id === "prefrontal" ? 1 : 0.5 }}
            />
            <text x="215" y="88" textAnchor="middle" fontSize="9" fill="#d95f3b" opacity="0.9" fontWeight="600" fontFamily="Caveat, cursive">
              Prefrontal
            </text>
            <text x="215" y="100" textAnchor="middle" fontSize="8" fill="#d95f3b" opacity="0.6" fontFamily="Caveat, cursive">
              Cortex
            </text>
          </motion.g>

          {/* Hippocampus */}
          <motion.g
            className="cursor-pointer"
            onClick={() => setActiveRegion(activeRegion?.id === "hippocampus" ? null : BRAIN_REGIONS[1])}
            whileHover={{ scale: 1.02 }}
          >
            <motion.ellipse
              cx="232" cy="187" rx="55" ry="35"
              fill={`url(#grad-hippocampus)`}
              animate={{ opacity: activeRegion?.id === "hippocampus" ? 0.9 : getRegionOpacity(BRAIN_REGIONS[1]) * 0.65 }}
              transition={{ duration: 0.3 }}
            />
            <motion.ellipse
              cx="232" cy="187" rx="46" ry="28"
              fill="none"
              stroke="#3d6fa8"
              strokeWidth="1.5"
              strokeDasharray="5 3"
              animate={{ opacity: activeRegion?.id === "hippocampus" ? 1 : 0.5 }}
            />
            <text x="234" y="185" textAnchor="middle" fontSize="9" fill="#3d6fa8" opacity="0.9" fontWeight="600" fontFamily="Caveat, cursive">
              Hippocampus
            </text>
          </motion.g>

          {/* Amygdala */}
          <motion.g
            className="cursor-pointer"
            onClick={() => setActiveRegion(activeRegion?.id === "amygdala" ? null : BRAIN_REGIONS[2])}
            whileHover={{ scale: 1.02 }}
          >
            <motion.ellipse
              cx="155" cy="210" rx="50" ry="32"
              fill={`url(#grad-amygdala)`}
              animate={{ opacity: activeRegion?.id === "amygdala" ? 0.9 : getRegionOpacity(BRAIN_REGIONS[2]) * 0.65 }}
              transition={{ duration: 0.3 }}
            />
            <motion.ellipse
              cx="155" cy="210" rx="40" ry="25"
              fill="none"
              stroke="#d4788a"
              strokeWidth="1.5"
              strokeDasharray="5 3"
              animate={{ opacity: activeRegion?.id === "amygdala" ? 1 : 0.5 }}
            />
            <text x="155" y="207" textAnchor="middle" fontSize="8" fill="#d4788a" opacity="0.9" fontWeight="600" fontFamily="Caveat, cursive">
              Amygdala
            </text>
            <text x="155" y="218" textAnchor="middle" fontSize="7" fill="#d4788a" opacity="0.6" fontFamily="Caveat, cursive">
              / Limbic
            </text>
          </motion.g>

          {/* Connection lines */}
          <line x1="210" y1="137" x2="227" y2="159" stroke="#d4c9b8" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="200" y1="140" x2="167" y2="185" stroke="#d4c9b8" strokeWidth="1" strokeDasharray="3 2" />

          {!activeRegion && (
            <text x="200" y="312" textAnchor="middle" fontSize="10" fill="#9b8c7a" fontFamily="Caveat, cursive" opacity="0.7">
              tap a region to explore
            </text>
          )}
        </svg>
      </div>

      {/* Info panel */}
      <div className="flex-1 min-h-[240px]">
        <AnimatePresence mode="wait">
          {activeRegion ? (
            <motion.div
              key={activeRegion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: activeRegion.color, boxShadow: `0 0 6px ${activeRegion.color}66` }}
                  />
                  <p
                    className="text-xs uppercase tracking-widest"
                    style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
                  >
                    {activeRegion.subtitle}
                  </p>
                </div>
                <h3
                  className="text-2xl font-bold"
                  style={{
                    color: activeRegion.color,
                    fontFamily: "var(--font-display)",
                    fontVariationSettings: "'opsz' 72",
                  }}
                >
                  {activeRegion.label}
                </h3>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: "#6b5c4a" }}>{activeRegion.description}</p>

              <div
                className="p-4 rounded-xl"
                style={{ background: `${activeRegion.color}0a`, border: `1px solid ${activeRegion.color}22` }}
              >
                <p
                  className="text-xs font-semibold uppercase tracking-widest mb-2"
                  style={{ color: activeRegion.color, fontFamily: "var(--font-handwriting)" }}
                >
                  Sleep Deprivation Effect
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "#6b5c4a" }}>{activeRegion.sleepEffect}</p>
              </div>

              <div className="p-3 rounded-lg" style={{ background: "#f5f0e8", border: "1px solid #e8dfd0" }}>
                <p className="text-xs italic leading-relaxed" style={{ color: "#9b8c7a" }}>{activeRegion.researchNote}</p>
              </div>

              {scores && (
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "#e8dfd0" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: activeRegion.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(scores[activeRegion.metricKey] as number)}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                  <span
                    className="text-sm font-mono font-bold"
                    style={{ color: activeRegion.color }}
                  >
                    {Math.round(scores[activeRegion.metricKey] as number)}/100
                  </span>
                </div>
              )}

              <button
                className="text-xs transition-colors"
                style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}
                onClick={() => setActiveRegion(null)}
              >
                ← back to brain map
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <p
                className="text-sm italic mb-4"
                style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
              >
                Select a brain region to learn how sleep affects it ↑
              </p>
              {BRAIN_REGIONS.map((region) => (
                <motion.button
                  key={region.id}
                  className="text-left w-full p-3 rounded-xl transition-all"
                  style={{
                    background: `${region.color}08`,
                    border: `1px solid ${region.color}22`,
                  }}
                  whileHover={{ x: 4, background: `${region.color}14` }}
                  onClick={() => setActiveRegion(region)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: region.color }}
                    />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: region.color, fontFamily: "var(--font-display)" }}>
                        {region.label}
                      </p>
                      <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                        {region.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
