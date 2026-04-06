"use client";

import { useState, useRef, useMemo } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "framer-motion";
import type { SleepInputs } from "@/types/sleep";
import { computeVigilance } from "@/lib/sleepModel";

interface HeatmapLabProps {
  userInputs: SleepInputs;
}

const HOURS_RANGE = [3, 4, 5, 6, 7, 8, 9, 10];
const STRESS_RANGE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
// Reversed so stress=10 renders at top (matching conventional Y-axis direction)
const STRESS_REVERSED = [...STRESS_RANGE].reverse();

function computeCell(hours: number, stress: number): number {
  const fakeInputs: SleepInputs = {
    hoursLastNight: hours,
    sleepQuality: Math.max(1, 10 - stress * 0.5),
    night1Hours: hours,
    night2Hours: hours,
    night3Hours: hours,
    stressLevel: stress,
    caffeineIntake: 1,
    bedtimeConsistency: 7,
  };
  return computeVigilance(fakeInputs);
}

function getInterpretation(hours: number, stress: number, value: number): string {
  if (value >= 85) {
    return `${hours}h sleep with stress ${stress}/10 puts the brain near peak vigilance — attention and reaction time are close to full potential.`;
  }
  if (value >= 70) {
    return `Adequate sleep, but elevated stress is shaving alertness. You're clear and functional, just not fully optimized.`;
  }
  if (value >= 55) {
    return `Moderate vigilance. Sleep and stress are working against each other here — expect friction on demanding cognitive tasks.`;
  }
  if (value >= 40) {
    return `Noticeably reduced alertness. Sleep debt and elevated stress are compounding — sustained focus becomes measurably harder.`;
  }
  return `Significantly impaired vigilance. This combination substantially limits the brain's ability to maintain alertness and attention.`;
}

function getVigilanceColor(value: number): string {
  if (value >= 75) return "#5a8a5f";
  if (value >= 50) return "#e8c040";
  return "#d95f3b";
}

// True if dark text reads better on this background
function prefersDarkText(hexBg: string): boolean {
  const h = hexBg.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.42;
}

interface TooltipState {
  hours: number;
  stress: number;
  value: number;
  x: number;
  y: number;
}

export function HeatmapLab({ userInputs }: HeatmapLabProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [showScores, setShowScores] = useState(true);

  const colorScale = useMemo(
    () =>
      d3
        .scaleSequential()
        .domain([0, 100])
        .interpolator(d3.interpolateRgbBasis(["#4a2c18", "#d95f3b", "#e8c040", "#5a8a5f"])),
    []
  );

  const cells = useMemo(
    () =>
      STRESS_REVERSED.flatMap((stress, si) =>
        HOURS_RANGE.map((hours, hi) => {
          const value = computeCell(hours, stress);
          return { hours, stress, hi, si, value, color: colorScale(value) };
        })
      ),
    [colorScale]
  );

  const userHoursIdx = HOURS_RANGE.findIndex((h) => h >= Math.round(userInputs.hoursLastNight));
  const userStressIdx = STRESS_REVERSED.findIndex((s) => s === Math.round(userInputs.stressLevel));
  const validUser = userHoursIdx >= 0 && userStressIdx >= 0;

  const userHours = validUser ? HOURS_RANGE[userHoursIdx] : null;
  const userStress = validUser ? STRESS_REVERSED[userStressIdx] : null;
  const userCell = validUser
    ? cells.find((c) => c.hi === userHoursIdx && c.si === userStressIdx)
    : null;
  const userValue = userCell?.value ?? null;

  const handleMouseEnter = (
    hours: number,
    stress: number,
    value: number,
    e: React.MouseEvent
  ) => {
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTooltip({ hours, stress, value, x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!tooltip) return;
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTooltip((prev) =>
      prev ? { ...prev, x: e.clientX - rect.left, y: e.clientY - rect.top } : null
    );
  };

  const TOOLTIP_W = 272;

  return (
    <div className="space-y-5">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-x-3 gap-y-3 flex-wrap">
        <div>
          <h4
            className="text-sm font-bold"
            style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
          >
            Vigilance Heatmap
          </h4>
          <p
            className="text-xs mt-0.5 leading-snug"
            style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
          >
            Higher scores = stronger modeled alertness and sustained attention.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          {/* Scores toggle */}
          <button
            onClick={() => setShowScores((v) => !v)}
            style={{
              fontSize: 11,
              padding: "5px 13px",
              borderRadius: 999,
              background: showScores ? "rgba(90,138,95,0.14)" : "#f0ebe3",
              color: showScores ? "#5a8a5f" : "#9b8c7a",
              border: `1px solid ${showScores ? "rgba(90,138,95,0.28)" : "#e8dfd0"}`,
              fontFamily: "var(--font-handwriting)",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
              lineHeight: 1,
            }}
          >
            {showScores ? "Scores on" : "Color only"}
          </button>

          {/* Legend */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 11,
                color: "#9b8c7a",
                fontFamily: "var(--font-handwriting)",
              }}
            >
              Low
            </span>
            <div
              style={{
                width: 48,
                height: 8,
                borderRadius: 99,
                background:
                  "linear-gradient(90deg, #4a2c18, #d95f3b, #e8c040, #5a8a5f)",
              }}
            />
            <span
              style={{
                fontSize: 11,
                color: "#9b8c7a",
                fontFamily: "var(--font-handwriting)",
              }}
            >
              High
            </span>
          </div>
        </div>
      </div>

      {/* ── Chart area ─────────────────────────────────────────────────────── */}
      <div
        ref={chartRef}
        className="relative"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
          {/* Y-axis title */}
          <div
            style={{
              width: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 40,
            }}
          >
            <span
              style={{
                display: "block",
                transform: "rotate(-90deg)",
                whiteSpace: "nowrap",
                fontSize: 9,
                letterSpacing: "0.1em",
                color: "#9b8c7a",
                fontFamily: "var(--font-handwriting)",
              }}
            >
              STRESS LEVEL
            </span>
          </div>

          {/* Y-axis tick labels */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-around",
              width: 16,
              paddingBottom: 40,
            }}
          >
            {STRESS_REVERSED.map((s) => (
              <span
                key={s}
                style={{
                  fontSize: 11,
                  color: "#6b5c4a",
                  fontFamily: "var(--font-handwriting)",
                  fontWeight: 600,
                  lineHeight: 1,
                  textAlign: "right",
                  display: "block",
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Grid + x-axis */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Cell grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${HOURS_RANGE.length}, 1fr)`,
                gridTemplateRows: `repeat(${STRESS_REVERSED.length}, 1fr)`,
                gap: 3,
                height: 268,
                flexShrink: 0,
              }}
            >
              {cells.map(({ hours, stress, hi, si, value, color }) => {
                const isHov =
                  tooltip?.hours === hours && tooltip?.stress === stress;
                const isUser = hi === userHoursIdx && si === userStressIdx;
                const dimmed = tooltip !== null && !isHov && !isUser;
                const darkText = prefersDarkText(color);

                return (
                  <div
                    key={`${hours}-${stress}`}
                    style={{
                      background: color,
                      borderRadius: 5,
                      opacity: dimmed ? 0.32 : 0.93,
                      transform: isHov ? "scale(1.08)" : "scale(1)",
                      filter: isHov
                        ? "brightness(1.2) drop-shadow(0 2px 8px rgba(42,33,24,0.28))"
                        : "none",
                      transition: "opacity 0.12s, transform 0.1s, filter 0.12s",
                      position: "relative",
                      zIndex: isHov ? 3 : 1,
                      cursor: "default",
                      outline: isUser
                        ? "2.5px solid #d95f3b"
                        : isHov
                        ? "1.5px solid rgba(255,254,249,0.45)"
                        : "none",
                      outlineOffset: isUser ? 1 : 0,
                    }}
                    onMouseEnter={(e) =>
                      handleMouseEnter(hours, stress, value, e)
                    }
                  >
                    {/* Score label */}
                    {showScores && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 9,
                          fontWeight: 700,
                          fontFamily: "JetBrains Mono, monospace",
                          color: darkText
                            ? "rgba(42,33,24,0.82)"
                            : "rgba(255,254,249,0.92)",
                          pointerEvents: "none",
                          lineHeight: 1,
                        }}
                      >
                        {Math.round(value)}
                      </span>
                    )}

                    {/* User marker */}
                    {isUser && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          pointerEvents: "none",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: "#d95f3b",
                            border: "2px solid white",
                            boxShadow:
                              "0 0 0 2.5px rgba(217,95,59,0.5), 0 1px 4px rgba(0,0,0,0.2)",
                          }}
                        />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* X-axis tick labels */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${HOURS_RANGE.length}, 1fr)`,
                marginTop: 8,
              }}
            >
              {HOURS_RANGE.map((h) => (
                <span
                  key={h}
                  style={{
                    textAlign: "center",
                    fontSize: 11,
                    color: "#6b5c4a",
                    fontFamily: "var(--font-handwriting)",
                    fontWeight: 600,
                    lineHeight: 1,
                  }}
                >
                  {h}h
                </span>
              ))}
            </div>

            {/* X-axis title */}
            <p
              style={{
                textAlign: "center",
                fontSize: 9,
                letterSpacing: "0.1em",
                color: "#9b8c7a",
                fontFamily: "var(--font-handwriting)",
                marginTop: 5,
                marginBottom: 0,
              }}
            >
              HOURS OF SLEEP
            </p>
          </div>
        </div>

        {/* ── Tooltip ──────────────────────────────────────────────────────── */}
        <AnimatePresence>
          {tooltip &&
            (() => {
              const interp = getInterpretation(
                tooltip.hours,
                tooltip.stress,
                tooltip.value
              );
              const vColor = getVigilanceColor(tooltip.value);
              const containerW = chartRef.current?.offsetWidth ?? 440;
              let left = tooltip.x - TOOLTIP_W / 2;
              let top = tooltip.y - 184;
              // Clamp horizontally
              left = Math.max(4, Math.min(left, containerW - TOOLTIP_W - 4));
              // Flip below cursor if too close to top
              if (top < 4) top = tooltip.y + 20;

              return (
                <motion.div
                  key={`${tooltip.hours}-${tooltip.stress}`}
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    top,
                    left,
                    width: TOOLTIP_W,
                    background: "#2a2118",
                    borderRadius: 14,
                    padding: "14px 16px",
                    boxShadow:
                      "0 12px 40px rgba(42,33,24,0.45), 0 2px 8px rgba(42,33,24,0.18)",
                    border: "1px solid rgba(255,254,249,0.09)",
                    zIndex: 40,
                    pointerEvents: "none",
                  }}
                >
                  {/* Three metrics */}
                  <div
                    style={{
                      display: "flex",
                      marginBottom: 11,
                    }}
                  >
                    {[
                      {
                        label: "Sleep",
                        val: `${tooltip.hours}h`,
                        color: "#faf6ef",
                      },
                      {
                        label: "Stress",
                        val: `${tooltip.stress}/10`,
                        color: "#faf6ef",
                      },
                      {
                        label: "Vigilance",
                        val: String(Math.round(tooltip.value)),
                        color: vColor,
                      },
                    ].map((item, i) => (
                      <div
                        key={item.label}
                        style={{
                          flex: 1,
                          textAlign: "center",
                          borderLeft:
                            i > 0
                              ? "1px solid rgba(255,254,249,0.08)"
                              : "none",
                          padding: "0 6px",
                        }}
                      >
                        <p
                          style={{
                            fontSize: 9,
                            color: "rgba(250,246,239,0.38)",
                            fontFamily: "var(--font-handwriting)",
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                            marginBottom: 4,
                            lineHeight: 1,
                          }}
                        >
                          {item.label}
                        </p>
                        <p
                          style={{
                            fontSize: 19,
                            fontWeight: 700,
                            color: item.color,
                            fontFamily: "var(--font-display)",
                            lineHeight: 1,
                            margin: 0,
                          }}
                        >
                          {item.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Divider */}
                  <div
                    style={{
                      height: 1,
                      background: "rgba(255,254,249,0.07)",
                      marginBottom: 10,
                    }}
                  />

                  {/* Interpretation */}
                  <p
                    style={{
                      fontSize: 11,
                      color: "rgba(250,246,239,0.58)",
                      fontFamily: "var(--font-handwriting)",
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {interp}
                  </p>
                </motion.div>
              );
            })()}
        </AnimatePresence>
      </div>

      {/* ── User annotation card ────────────────────────────────────────────── */}
      {validUser && userValue !== null && userHours !== null && userStress !== null && (
        <div
          style={{
            background: "rgba(217,95,59,0.07)",
            border: "1px solid rgba(217,95,59,0.18)",
            borderRadius: 12,
            padding: "12px 16px",
          }}
        >
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span
              style={{
                display: "inline-block",
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: "#d95f3b",
                marginTop: 4,
                flexShrink: 0,
                boxShadow: "0 0 0 3px rgba(217,95,59,0.18)",
              }}
            />
            <div>
              <p
                style={{
                  fontSize: 13,
                  color: "#2a2118",
                  fontFamily: "var(--font-handwriting)",
                  fontWeight: 600,
                  lineHeight: 1.45,
                  margin: "0 0 5px 0",
                }}
              >
                Your modeled state:{" "}
                <span style={{ color: "#d95f3b" }}>
                  {userHours}h sleep · stress {userStress}/10
                </span>
                {" → "}
                <span
                  style={{
                    color: getVigilanceColor(userValue),
                    fontWeight: 700,
                  }}
                >
                  vigilance {Math.round(userValue)}
                </span>
              </p>
              <p
                style={{
                  fontSize: 12,
                  color: "#6b5c4a",
                  fontFamily: "var(--font-handwriting)",
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {getInterpretation(userHours, userStress, userValue)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
