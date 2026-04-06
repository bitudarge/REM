"use client";

import { motion } from "framer-motion";

interface PullQuoteProps {
  quote: string;
  attribution?: string;
  color?: string;
}

export function PullQuote({ quote, attribution, color = "#d95f3b" }: PullQuoteProps) {
  return (
    <motion.blockquote
      className="relative my-8"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div
        className="pl-6 py-1"
        style={{ borderLeft: `3px solid ${color}` }}
      >
        <p
          className="text-xl lg:text-2xl leading-relaxed"
          style={{
            color: "#2a2118",
            fontFamily: "var(--font-display)",
            fontVariationSettings: "'opsz' 72",
            fontStyle: "italic",
          }}
        >
          &ldquo;{quote}&rdquo;
        </p>
        {attribution && (
          <p
            className="text-sm mt-3"
            style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive" }}
          >
            {attribution}
          </p>
        )}
      </div>
    </motion.blockquote>
  );
}
