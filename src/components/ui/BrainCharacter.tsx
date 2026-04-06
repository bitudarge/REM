"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useMemo } from "react";

export type BrainExpression = "exhausted" | "tired" | "okay" | "good" | "great";

interface BrainCharacterProps {
  sleepHours: number;
  size?: number;
  animate?: boolean;
  className?: string;
}

export function getExpression(hours: number): BrainExpression {
  if (hours < 5) return "exhausted";
  if (hours < 6) return "tired";
  if (hours < 7) return "okay";
  if (hours < 8) return "good";
  return "great";
}

function getBrainColor(hours: number): string {
  if (hours < 5) return "#d4b8a8";
  if (hours < 6) return "#e8c9a8";
  if (hours < 7) return "#f0c9a0";
  if (hours < 8) return "#f5c5a3";
  return "#f7bfa0";
}

// ─── Eye shapes ───────────────────────────────────────────────────────────────

function Eyes({ expression }: { expression: BrainExpression }) {
  if (expression === "exhausted") {
    return (
      <g>
        <ellipse cx="78" cy="95" rx="9" ry="5" fill="#2a2118" opacity="0.75" />
        <rect x="69" y="88" width="18" height="8" fill="#f5c5a3" rx="1" />
        <ellipse cx="122" cy="95" rx="9" ry="5" fill="#2a2118" opacity="0.75" />
        <rect x="113" y="88" width="18" height="8" fill="#f5c5a3" rx="1" />
        <path d="M 69 90 Q 78 86 87 90" fill="#d4a87a" stroke="none" opacity="0.5" />
        <path d="M 113 90 Q 122 86 131 90" fill="#d4a87a" stroke="none" opacity="0.5" />
        {/* Teardrop */}
        <motion.ellipse
          cx="84" cy="104" rx="2.5" ry="3.5" fill="#a8c8e8" opacity="0.7"
          animate={{ y: [0, 6, 12], opacity: [0.7, 0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
        />
      </g>
    );
  }

  if (expression === "tired") {
    return (
      <g>
        <ellipse cx="78" cy="96" rx="8" ry="7" fill="white" />
        <ellipse cx="78" cy="96" rx="5" ry="5" fill="#2a2118" opacity="0.8" />
        <ellipse cx="80" cy="94" rx="2" ry="2" fill="white" opacity="0.6" />
        <ellipse cx="122" cy="96" rx="8" ry="7" fill="white" />
        <ellipse cx="122" cy="96" rx="5" ry="5" fill="#2a2118" opacity="0.8" />
        <ellipse cx="124" cy="94" rx="2" ry="2" fill="white" opacity="0.6" />
        <path d="M 70 93 Q 78 88 86 93" fill="#f0c9a0" stroke="none" />
        <path d="M 114 93 Q 122 88 130 93" fill="#f0c9a0" stroke="none" />
      </g>
    );
  }

  if (expression === "okay") {
    return (
      <g>
        <ellipse cx="78" cy="95" rx="9" ry="9" fill="white" />
        <ellipse cx="78" cy="95" rx="6" ry="6" fill="#3d2a1a" />
        <ellipse cx="80" cy="93" rx="2" ry="2" fill="white" opacity="0.7" />
        <ellipse cx="122" cy="95" rx="9" ry="9" fill="white" />
        <ellipse cx="122" cy="95" rx="6" ry="6" fill="#3d2a1a" />
        <ellipse cx="124" cy="93" rx="2" ry="2" fill="white" opacity="0.7" />
      </g>
    );
  }

  if (expression === "good") {
    return (
      <g>
        <ellipse cx="78" cy="94" rx="10" ry="10" fill="white" />
        <ellipse cx="78" cy="95" rx="7" ry="7" fill="#3d2a1a" />
        <ellipse cx="80" cy="92" rx="2.5" ry="2.5" fill="white" opacity="0.8" />
        <ellipse cx="84" cy="97" rx="1" ry="1" fill="white" opacity="0.4" />
        <ellipse cx="122" cy="94" rx="10" ry="10" fill="white" />
        <ellipse cx="122" cy="95" rx="7" ry="7" fill="#3d2a1a" />
        <ellipse cx="124" cy="92" rx="2.5" ry="2.5" fill="white" opacity="0.8" />
        <ellipse cx="128" cy="97" rx="1" ry="1" fill="white" opacity="0.4" />
      </g>
    );
  }

  // great: sparkly arc eyes
  return (
    <g>
      <path d="M 68 98 Q 78 86 88 98" fill="none" stroke="#3d2a1a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 112 98 Q 122 86 132 98" fill="none" stroke="#3d2a1a" strokeWidth="3.5" strokeLinecap="round" />
      <motion.text x="58" y="82" fontSize="11" fill="#e8c040"
        animate={{ scale: [1, 1.3, 1], rotate: [0, 20, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ transformOrigin: "63px 77px" }}
      >✦</motion.text>
      <motion.text x="132" y="80" fontSize="9" fill="#e8c040"
        animate={{ scale: [1, 1.4, 1], rotate: [0, -20, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.4 }}
        style={{ transformOrigin: "136px 76px" }}
      >✦</motion.text>
      <motion.text x="52" y="70" fontSize="7" fill="#d4788a" opacity="0.8"
        animate={{ y: [70, 62, 70], opacity: [0.8, 0.3, 0.8] }}
        transition={{ duration: 3, repeat: Infinity, delay: 0.8 }}
      >✦</motion.text>
    </g>
  );
}

// ─── Mouth shapes ─────────────────────────────────────────────────────────────

function Mouth({ expression }: { expression: BrainExpression }) {
  if (expression === "exhausted") {
    return (
      <path
        d="M 88 122 Q 100 119 112 122"
        fill="none" stroke="#d4a87a" strokeWidth="2.5" strokeLinecap="round"
      />
    );
  }
  if (expression === "tired") {
    return (
      <path
        d="M 88 120 Q 100 118 112 120"
        fill="none" stroke="#c4987a" strokeWidth="2.5" strokeLinecap="round"
      />
    );
  }
  if (expression === "okay") {
    return (
      <path
        d="M 88 120 Q 100 121 112 120"
        fill="none" stroke="#b4886a" strokeWidth="2.5" strokeLinecap="round"
      />
    );
  }
  if (expression === "good") {
    return (
      <path
        d="M 86 119 Q 100 128 114 119"
        fill="none" stroke="#a4785a" strokeWidth="2.5" strokeLinecap="round"
      />
    );
  }
  // great: open happy mouth with tiny teeth
  return (
    <g>
      <path
        d="M 84 117 Q 100 133 116 117"
        fill="#f0a090" stroke="#a4785a" strokeWidth="2" strokeLinecap="round"
      />
      <path
        d="M 91 118 L 91 124 M 100 119 L 100 125 M 109 118 L 109 124"
        stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"
      />
    </g>
  );
}

// ─── Blush ────────────────────────────────────────────────────────────────────

function Blush({ expression }: { expression: BrainExpression }) {
  const opacity = expression === "good" ? 0.35 : expression === "great" ? 0.5 : expression === "tired" ? 0.18 : 0;
  if (opacity === 0) return null;
  return (
    <g>
      <ellipse cx="58" cy="112" rx="14" ry="9" fill="#f4a0a0" opacity={opacity} />
      <ellipse cx="142" cy="112" rx="14" ry="9" fill="#f4a0a0" opacity={opacity} />
    </g>
  );
}

// ─── Floating accessories by expression ──────────────────────────────────────

function Accessories({ expression }: { expression: BrainExpression }) {
  if (expression === "exhausted") {
    // ZZZ floating
    return (
      <g>
        {[
          { x: 148, y: 75, size: 14, delay: 0 },
          { x: 158, y: 62, size: 10, delay: 0.4 },
          { x: 166, y: 52, size: 7, delay: 0.8 },
        ].map((z, i) => (
          <motion.text
            key={i}
            x={z.x} y={z.y}
            fontSize={z.size}
            fontFamily="Caveat, cursive"
            fill="#9b8c7a"
            fontWeight="700"
            animate={{ y: [z.y, z.y - 20, z.y - 40], opacity: [0.8, 0.5, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 0.5, delay: z.delay }}
          >
            z
          </motion.text>
        ))}
      </g>
    );
  }

  if (expression === "tired") {
    // Droopy stars above head
    return (
      <g>
        <motion.text x="142" y="48" fontSize="10" fill="#9b8c7a"
          animate={{ opacity: [0.6, 0.2, 0.6], rotate: [0, 20, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ transformOrigin: "147px 44px" }}
        >☆</motion.text>
        <motion.text x="48" y="55" fontSize="8" fill="#c4b8a8"
          animate={{ opacity: [0.4, 0.1, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        >☆</motion.text>
      </g>
    );
  }

  if (expression === "great") {
    // Hearts and sparkles
    return (
      <g>
        {[
          { x: 148, y: 55, char: "♥", color: "#d4788a", size: 14, delay: 0 },
          { x: 38, y: 62, char: "★", color: "#e8c040", size: 11, delay: 0.5 },
          { x: 155, y: 35, char: "✦", color: "#5a8a5f", size: 9, delay: 0.9 },
          { x: 30, y: 38, char: "♥", color: "#d95f3b", size: 8, delay: 1.3 },
        ].map((item, i) => (
          <motion.text
            key={i}
            x={item.x} y={item.y}
            fontSize={item.size}
            fill={item.color}
            animate={{
              y: [item.y, item.y - 18, item.y - 36],
              opacity: [0.9, 0.6, 0],
              scale: [1, 1.2, 0.8],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              repeatDelay: 0.8,
              delay: item.delay,
            }}
            style={{ transformOrigin: `${item.x + 5}px ${item.y - 5}px` }}
          >
            {item.char}
          </motion.text>
        ))}
      </g>
    );
  }

  if (expression === "good") {
    // Small music notes
    return (
      <g>
        <motion.text x="148" y="58" fontSize="12" fill="#5a8a5f" opacity="0.6"
          animate={{ y: [58, 48, 38], opacity: [0.6, 0.3, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
        >♪</motion.text>
        <motion.text x="36" y="65" fontSize="9" fill="#3d6fa8" opacity="0.5"
          animate={{ y: [65, 55, 45], opacity: [0.5, 0.2, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1, delay: 0.7 }}
        >♫</motion.text>
      </g>
    );
  }

  return null;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function BrainCharacter({
  sleepHours,
  size = 200,
  animate: shouldAnimate = true,
  className = "",
}: BrainCharacterProps) {
  const expression = useMemo(() => getExpression(sleepHours), [sleepHours]);
  const brainColor = useMemo(() => getBrainColor(sleepHours), [sleepHours]);

  // Pulse when sleep-deprived, calm when rested
  const floatAmp = sleepHours < 6 ? 8 : 5;
  const floatDur = sleepHours < 6 ? 2.5 : 4;

  return (
    <motion.div
      className={`inline-block ${className}`}
      animate={shouldAnimate ? { y: [0, -floatAmp, 0] } : {}}
      transition={{ duration: floatDur, repeat: Infinity, ease: "easeInOut" }}
      style={{ width: size, height: size * 0.95 }}
    >
      <motion.div>
        <svg
          viewBox="0 0 200 190"
          width={size}
          height={size * 0.95}
          style={{ overflow: "visible" }}
        >
          <defs>
            <filter id="brain-char-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2" dy="5" stdDeviation="5" floodColor="#d4a87a" floodOpacity="0.28" />
            </filter>
            <filter id="blush-blur">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Accessories (ZZZ, hearts, etc.) */}
          <Accessories expression={expression} />

          {/* Brain body */}
          <motion.path
            d="M 100 28
               C 125 18, 168 38, 172 76
               C 176 108, 162 136, 148 150
               C 136 162, 118 166, 100 166
               C 82 166, 64 162, 52 150
               C 38 136, 24 108, 28 76
               C 32 38, 75 18, 100 28 Z"
            animate={{ fill: brainColor }}
            transition={{ duration: 0.6 }}
            stroke="#d4a87a"
            strokeWidth="2.5"
            filter="url(#brain-char-shadow)"
          />

          {/* Center crease */}
          <path
            d="M 100 32 Q 104 100, 100 162"
            fill="none" stroke="#d4a87a" strokeWidth="1.5" opacity="0.3"
          />

          {/* Gyri folds */}
          {[
            "M 128 42 Q 155 60, 162 90",
            "M 72 42 Q 45 60, 38 90",
            "M 148 105 Q 155 125, 145 142",
            "M 52 105 Q 45 125, 55 142",
            "M 115 50 Q 130 70, 128 90",
            "M 85 50 Q 70 70, 72 90",
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#d4a87a" strokeWidth="1" opacity="0.18" strokeLinecap="round" />
          ))}

          {/* Shine highlight */}
          <ellipse cx="82" cy="50" rx="20" ry="11" fill="white" opacity="0.2" />

          {/* Blush */}
          <g filter="url(#blush-blur)">
            <Blush expression={expression} />
          </g>

          {/* Eyes */}
          <AnimatePresence mode="wait">
            <motion.g
              key={expression + "-eyes"}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.25 }}
              style={{ transformOrigin: "100px 95px" }}
            >
              <Eyes expression={expression} />
            </motion.g>
          </AnimatePresence>

          {/* Mouth */}
          <AnimatePresence mode="wait">
            <motion.g
              key={expression + "-mouth"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Mouth expression={expression} />
            </motion.g>
          </AnimatePresence>

          {/* Little feet/legs for character */}
          <ellipse cx="82" cy="172" rx="12" ry="6" fill={brainColor} stroke="#d4a87a" strokeWidth="1.5" opacity="0.7" />
          <ellipse cx="118" cy="172" rx="12" ry="6" fill={brainColor} stroke="#d4a87a" strokeWidth="1.5" opacity="0.7" />
          <ellipse cx="82" cy="176" rx="9" ry="4" fill="#d4a87a" opacity="0.25" />
          <ellipse cx="118" cy="176" rx="9" ry="4" fill="#d4a87a" opacity="0.25" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
