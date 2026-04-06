"use client";

import { motion } from "framer-motion";

interface SleepSliderProps {
  value: number;
  onChange: (hours: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showMarkers?: boolean;
  size?: "sm" | "md" | "lg";
}

export function SleepSlider({
  value,
  onChange,
  min = 3,
  max = 10,
  step = 0.5,
  label = "Hours of sleep",
  showMarkers = true,
  size = "md",
}: SleepSliderProps) {
  const pct = ((value - min) / (max - min)) * 100;

  function getColor(hours: number) {
    if (hours < 6) return "#d95f3b";   // coral — deprived
    if (hours < 7) return "#e8c040";   // amber — low
    if (hours < 7.5) return "#8ba86a"; // warm green
    if (hours <= 9) return "#5a8a5f";  // sage — optimal
    return "#3d6fa8";                   // blue — extended
  }

  function getLabel(hours: number) {
    if (hours < 5) return "quite short";
    if (hours < 6) return "under the minimum";
    if (hours < 7) return "a bit short";
    if (hours < 7.5) return "almost there";
    if (hours <= 9) return "in the sweet spot!";
    return "nice and long";
  }

  const color = getColor(value);
  const heightClass = size === "sm" ? "h-2" : size === "lg" ? "h-4" : "h-3";
  const thumbSize = size === "sm" ? 16 : size === "lg" ? 26 : 22;

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-medium uppercase tracking-widest"
          style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
        >
          {label}
        </span>
        <div className="flex items-center gap-2">
          <motion.span
            key={value}
            initial={{ scale: 1.25, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="text-3xl font-bold tabular-nums"
            style={{
              color,
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 72",
            }}
          >
            {value}h
          </motion.span>
          <motion.span
            key={getLabel(value)}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xs hidden sm:block"
            style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}
          >
            {getLabel(value)}
          </motion.span>
        </div>
      </div>

      <div className="relative">
        {/* Track background */}
        <div className={`w-full ${heightClass} rounded-full overflow-hidden`} style={{ background: "#e8dfd0" }}>
          <motion.div
            className={`h-full rounded-full`}
            style={{
              width: `${pct}%`,
              background: `linear-gradient(90deg, #f5c5a3, ${color})`,
              transition: "width 0.1s, background 0.4s",
            }}
          />
        </div>

        {/* Native input (invisible overlay) */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          style={{ height: "100%", margin: 0 }}
        />

        {/* Custom thumb */}
        <motion.div
          className="absolute top-1/2 pointer-events-none"
          style={{
            left: `calc(${pct}% - ${thumbSize / 2}px)`,
            top: "50%",
            transform: "translateY(-50%)",
            width: thumbSize,
            height: thumbSize,
            borderRadius: "50%",
            background: "white",
            border: `2.5px solid ${color}`,
            boxShadow: `0 2px 8px rgba(42,33,24,0.15), 0 0 0 3px ${color}22`,
            transition: "border-color 0.3s, box-shadow 0.3s",
          }}
          whileTap={{ scale: 1.15 }}
        />
      </div>

      {showMarkers && (
        <div className="flex justify-between px-1">
          {[3, 4, 5, 6, 7, 8, 9, 10].map((h) => (
            <button
              key={h}
              onClick={() => onChange(h)}
              className="text-xs transition-all duration-200"
              style={{
                color: value >= h ? color : "#d4c9b8",
                fontFamily: "var(--font-mono)",
                fontWeight: h === value ? "700" : "400",
              }}
            >
              {h}
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-center" style={{ color: "#c4b8a8", fontFamily: "var(--font-handwriting)" }}>
        Adults generally need 7–9 hours · National Sleep Foundation
      </p>
    </div>
  );
}
