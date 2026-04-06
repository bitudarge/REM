"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

interface ReactionTimeGaugeProps {
  score: number; // 0–100 (higher = better reaction time)
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function ReactionTimeGauge({
  score,
  label = "Reaction Speed",
  size = "md",
}: ReactionTimeGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const dimensions = {
    sm: { w: 100, h: 60, stroke: 6 },
    md: { w: 140, h: 80, stroke: 8 },
    lg: { w: 180, h: 100, stroke: 10 },
  };
  const d = dimensions[size];

  // Convert score to angle: 0→ -180deg (left), 100→ 0deg (right)
  const angle = -180 + (score / 100) * 180;

  function getColor(s: number) {
    if (s < 40) return "#ef4444";
    if (s < 60) return "#f97316";
    if (s < 75) return "#eab308";
    return "#22c55e";
  }

  const color = getColor(score);

  const cx = d.w / 2;
  const cy = d.h - 10;
  const r = (d.w / 2) - d.stroke * 1.5;

  // Needle endpoint
  const rad = (angle * Math.PI) / 180;
  const needleX = cx + (r * 0.75) * Math.cos(rad);
  const needleY = cy + (r * 0.75) * Math.sin(rad);

  // Arc path for filled portion
  const startAngle = Math.PI; // 180 degrees
  const endAngle = Math.PI + (score / 100) * Math.PI;

  const arcStartX = cx + r * Math.cos(startAngle);
  const arcStartY = cy + r * Math.sin(startAngle);
  const arcEndX = cx + r * Math.cos(endAngle);
  const arcEndY = cy + r * Math.sin(endAngle);

  const largeArcFlag = score > 50 ? 1 : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-brain-muted uppercase tracking-widest">{label}</span>
        <motion.span
          key={score}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-sm font-bold"
          style={{ color }}
        >
          {Math.round(score)}
        </motion.span>
      </div>

      <div className="flex justify-center">
        <svg width={d.w} height={d.h} viewBox={`0 0 ${d.w} ${d.h}`}>
          {/* Background arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={d.stroke}
            strokeLinecap="round"
          />

          {/* Zone markers */}
          {[0.3, 0.6, 0.8].map((frac, i) => {
            const a = Math.PI + frac * Math.PI;
            const x1 = cx + (r - d.stroke) * Math.cos(a);
            const y1 = cy + (r - d.stroke) * Math.sin(a);
            const x2 = cx + (r + d.stroke * 0.5) * Math.cos(a);
            const y2 = cy + (r + d.stroke * 0.5) * Math.sin(a);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(255,255,255,0.15)"
                strokeWidth={1}
              />
            );
          })}

          {/* Filled arc */}
          <motion.path
            d={`M ${arcStartX} ${arcStartY} A ${r} ${r} 0 ${largeArcFlag} 1 ${arcEndX} ${arcEndY}`}
            fill="none"
            stroke={color}
            strokeWidth={d.stroke}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: score / 100 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
          />

          {/* Needle */}
          <motion.line
            x1={cx}
            y1={cy}
            x2={needleX}
            y2={needleY}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ rotate: -180 }}
            animate={{ rotate: angle }}
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              filter: `drop-shadow(0 0 4px ${color})`,
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />

          {/* Center dot */}
          <circle cx={cx} cy={cy} r={4} fill={color} opacity={0.9} />

          {/* Labels */}
          <text x={cx - r + 4} y={cy + 12} fontSize="8" fill="rgba(255,255,255,0.3)" textAnchor="middle">
            Slow
          </text>
          <text x={cx + r - 4} y={cy + 12} fontSize="8" fill="rgba(255,255,255,0.3)" textAnchor="middle">
            Fast
          </text>
        </svg>
      </div>
    </div>
  );
}
