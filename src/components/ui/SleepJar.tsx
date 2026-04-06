"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

interface SleepJarProps {
  hours: number;         // 3–10
  quality?: number;      // 1–10
  sleepDebt?: number;    // 0–20
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

function getLiquidColor(quality: number, hours: number): string {
  if (hours < 5) return "#8b7a5a";       // muddy, very deprived
  if (quality <= 3) return "#a08060";     // murky low quality
  if (quality <= 5) return "#6b8fa0";     // dull dusty blue
  if (quality <= 7) return "#5a7fa0";     // medium quality blue
  return "#4a8f82";                       // clear sage-teal, well rested
}

function getLiquidGradientId(id: string) {
  return `jar-liquid-${id}`;
}

// Generate a sinusoidal wave SVG path across the top of liquid
function wavePathAt(y: number, amplitude: number, phase: number, width: number): string {
  const pts = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const dy = Math.sin((i / steps) * Math.PI * 2 + phase) * amplitude;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${(y + dy).toFixed(1)}`);
  }
  pts.push(`L ${width} 200 L 0 200 Z`);
  return pts.join(" ");
}

const SIZES = {
  sm: { w: 60, h: 90, fontSize: 12, strokeW: 1.5 },
  md: { w: 90, h: 135, fontSize: 16, strokeW: 2 },
  lg: { w: 120, h: 180, fontSize: 20, strokeW: 2.5 },
};

export function SleepJar({ hours, quality = 6, sleepDebt = 0, size = "md", showLabel = true }: SleepJarProps) {
  const { w, h, fontSize, strokeW } = SIZES[size];

  // Fill level: 0 at 3h, 1 at 10h
  const fillPct = Math.max(0.05, Math.min(0.97, (hours - 3) / 7));
  const liquidColor = getLiquidColor(quality, hours);

  // Jar geometry
  const neckH = h * 0.1;
  const neckW = w * 0.55;
  const bodyW = w * 0.85;
  const bodyH = h * 0.82;
  const cx = w / 2;
  const bodyTop = neckH + h * 0.05;
  const bodyBottom = bodyTop + bodyH;
  const liquidTop = bodyTop + (1 - fillPct) * bodyH;

  // Clip path for liquid (jar interior shape)
  const clipId = `jar-clip-${size}`;
  const gradId = `jar-grad-${size}`;

  const wave1 = wavePathAt(0, h * 0.015, 0, bodyW);
  const wave2 = wavePathAt(0, h * 0.015, Math.PI, bodyW);

  // Bubble positions
  const bubbles = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => ({
      x: cx - bodyW / 2 + 10 + i * (bodyW / 5),
      startY: bodyBottom - 10,
      delay: i * 0.7,
      r: 2.5 + i * 0.5,
    }));
  }, [cx, bodyW, bodyBottom]);

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg
        viewBox={`0 0 ${w} ${h + (showLabel ? fontSize + 8 : 4)}`}
        width={w}
        height={h + (showLabel ? fontSize + 8 : 4)}
        style={{ overflow: "visible" }}
      >
        <defs>
          <clipPath id={clipId}>
            {/* Jar interior — slightly inset from outline */}
            <path
              d={`
                M ${cx - neckW / 2} ${neckH}
                L ${cx - bodyW / 2 + strokeW} ${bodyTop}
                L ${cx - bodyW / 2 + strokeW} ${bodyBottom - 6}
                Q ${cx - bodyW / 2 + strokeW} ${bodyBottom} ${cx - bodyW / 2 + 6 + strokeW} ${bodyBottom}
                L ${cx + bodyW / 2 - 6 - strokeW} ${bodyBottom}
                Q ${cx + bodyW / 2 - strokeW} ${bodyBottom} ${cx + bodyW / 2 - strokeW} ${bodyBottom - 6}
                L ${cx + bodyW / 2 - strokeW} ${bodyTop}
                L ${cx + neckW / 2} ${neckH}
                Z
              `}
            />
          </clipPath>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={liquidColor} stopOpacity="0.7" />
            <stop offset="50%" stopColor={liquidColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={liquidColor} stopOpacity="0.7" />
          </linearGradient>
          <filter id="jar-glow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={liquidColor} floodOpacity="0.3" />
          </filter>
        </defs>

        {/* ── Liquid fill ── */}
        <g clipPath={`url(#${clipId})`}>
          {/* Static liquid body */}
          <motion.rect
            x={cx - bodyW / 2 + strokeW}
            width={bodyW - strokeW * 2}
            animate={{
              y: liquidTop,
              height: bodyBottom - liquidTop,
            }}
            initial={{
              y: bodyBottom,
              height: 0,
            }}
            transition={{ duration: 1.2, ease: [0.34, 1.3, 0.64, 1] }}
            fill={`url(#${gradId})`}
          />

          {/* Animated wave surface */}
          <g transform={`translate(${cx - bodyW / 2 + strokeW}, ${liquidTop - h * 0.015})`}>
            <motion.path
              d={wave1}
              fill={liquidColor}
              opacity={0.8}
              animate={{ d: [wave1, wave2, wave1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
          </g>

          {/* Rising bubbles */}
          {hours > 6 && bubbles.map((b, i) => (
            <motion.circle
              key={i}
              cx={b.x}
              cy={b.startY}
              r={b.r}
              fill="white"
              opacity={0.4}
              animate={{
                cy: [b.startY, b.startY - bodyH * 0.5],
                opacity: [0.4, 0],
                scale: [1, 0.4],
              }}
              transition={{
                duration: 2.5,
                delay: b.delay,
                repeat: Infinity,
                repeatDelay: 1.5,
              }}
            />
          ))}
        </g>

        {/* ── Jar outline ── */}
        {/* Lid / cap */}
        <rect
          x={cx - neckW / 2 - 2}
          y={0}
          width={neckW + 4}
          height={neckH * 0.7}
          rx={3}
          fill="#e8dfd0"
          stroke="#d4c9b8"
          strokeWidth={strokeW}
        />
        {/* Neck */}
        <path
          d={`M ${cx - neckW / 2} ${neckH * 0.7} L ${cx - bodyW / 2} ${bodyTop} L ${cx + bodyW / 2} ${bodyTop} L ${cx + neckW / 2} ${neckH * 0.7} Z`}
          fill="#fffef9"
          stroke="#d4c9b8"
          strokeWidth={strokeW}
        />
        {/* Body outline */}
        <path
          d={`
            M ${cx - bodyW / 2} ${bodyTop}
            L ${cx - bodyW / 2} ${bodyBottom - 8}
            Q ${cx - bodyW / 2} ${bodyBottom} ${cx - bodyW / 2 + 8} ${bodyBottom}
            L ${cx + bodyW / 2 - 8} ${bodyBottom}
            Q ${cx + bodyW / 2} ${bodyBottom} ${cx + bodyW / 2} ${bodyBottom - 8}
            L ${cx + bodyW / 2} ${bodyTop}
          `}
          fill="rgba(255,254,249,0.3)"
          stroke="#d4c9b8"
          strokeWidth={strokeW}
        />

        {/* Glass highlight */}
        <path
          d={`M ${cx - bodyW / 2 + 5} ${bodyTop + 6} L ${cx - bodyW / 2 + 5} ${bodyBottom - 14}`}
          stroke="white"
          strokeWidth={strokeW + 1}
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d={`M ${cx - bodyW / 2 + 10} ${bodyTop + 6} L ${cx - bodyW / 2 + 10} ${bodyTop + h * 0.18}`}
          stroke="white"
          strokeWidth={strokeW * 0.6}
          strokeLinecap="round"
          opacity="0.25"
        />

        {/* Measurement lines on jar */}
        {[0.25, 0.5, 0.75].map((frac, i) => (
          <line
            key={i}
            x1={cx + bodyW / 2 - 8}
            y1={bodyBottom - frac * bodyH}
            x2={cx + bodyW / 2}
            y2={bodyBottom - frac * bodyH}
            stroke="#d4c9b8"
            strokeWidth={0.8}
            opacity={0.6}
          />
        ))}

        {/* Label */}
        {showLabel && (
          <text
            x={cx}
            y={h + fontSize + 2}
            textAnchor="middle"
            fontSize={fontSize}
            fontFamily="Caveat, cursive"
            fontWeight="600"
            fill="#6b5c4a"
          >
            {hours}h
          </text>
        )}
      </svg>
    </div>
  );
}
