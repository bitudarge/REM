"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface Step {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  stat: string;
  statSource: string;
}

interface StickyStorySectionProps {
  steps: Step[];
  visual: React.ReactNode;
  className?: string;
}

// ── Mobile: scrolling cards ────────────────────────────────────────────────────

function MobileStoryCards({ steps, visual }: { steps: Step[]; visual: React.ReactNode }) {
  return (
    <div className="px-4 py-8">
      {/* Visual panel at top */}
      <div
        className="rounded-2xl overflow-hidden mb-8 flex items-center justify-center"
        style={{ height: 260, background: "#fffef9", border: "1px solid #e8dfd0" }}
      >
        {visual}
      </div>

      {/* Steps as scrolling cards */}
      <div className="space-y-5">
        {steps.map((step, i) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
            className="warm-card rounded-2xl p-5"
          >
            {/* Step counter */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                style={{ borderColor: "#d95f3b44" }}
              >
                <span
                  className="text-xs"
                  style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,#d95f3b33,transparent)" }} />
            </div>

            <p
              className="text-sm mb-1"
              style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
            >
              {step.subtitle}
            </p>
            <h3
              className="text-xl font-bold mb-3 leading-tight"
              style={{ color: "#2a2118", fontFamily: "var(--font-display)" }}
            >
              {step.title}
            </h3>
            <p className="text-sm leading-relaxed mb-4" style={{ color: "#6b5c4a" }}>
              {step.body}
            </p>

            {/* Stat */}
            <div
              className="rounded-xl p-4"
              style={{
                background: "#fef3c7",
                borderLeft: "4px solid #e8c040",
                boxShadow: "2px 2px 0 rgba(42,33,24,0.08)",
              }}
            >
              <p
                className="text-sm leading-relaxed mb-1"
                style={{ color: "#6b5c4a", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
              >
                &ldquo;{step.stat}&rdquo;
              </p>
              <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                {step.statSource}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Desktop: sticky scroll ─────────────────────────────────────────────────────

function DesktopStickyScroll({ steps, visual, className }: StickyStorySectionProps) {
  const containerRef = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const stepCount = steps.length;

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={{ height: `${stepCount * 100 + 50}vh` }}
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="w-full max-w-7xl mx-auto px-6 grid grid-cols-2 gap-12 items-center">
          {/* Left: sticky visual */}
          <div className="relative flex items-center justify-center h-[70vh]">
            {visual}
          </div>

          {/* Right: narrative text */}
          <div className="relative h-[70vh] flex items-center">
            {steps.map((step, i) => {
              const start = i / stepCount;
              const end = (i + 1) / stepCount;

              const opacity = useTransform(
                scrollYProgress,
                [start - 0.05, start + 0.1, end - 0.1, end + 0.05],
                [0, 1, 1, 0]
              );
              const translateY = useTransform(
                scrollYProgress,
                [start - 0.05, start + 0.1, end - 0.1, end + 0.05],
                [40, 0, 0, -40]
              );

              return (
                <motion.div
                  key={step.id}
                  className="absolute inset-0 flex flex-col justify-center"
                  style={{ opacity, y: translateY }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div
                      className="w-8 h-8 rounded-full border-2 flex items-center justify-center"
                      style={{ borderColor: "#d95f3b44" }}
                    >
                      <span
                        className="text-xs"
                        style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 700 }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,#d95f3b33,transparent)" }} />
                  </div>

                  <p
                    className="text-base mb-2"
                    style={{ color: "#d95f3b", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
                  >
                    {step.subtitle}
                  </p>

                  <h3
                    className="text-3xl lg:text-4xl font-bold mb-4 leading-tight"
                    style={{ color: "#2a2118", fontFamily: "var(--font-display)", fontVariationSettings: "'opsz' 72" }}
                  >
                    {step.title}
                  </h3>

                  <p className="leading-relaxed text-base lg:text-lg mb-6 max-w-lg" style={{ color: "#6b5c4a" }}>
                    {step.body}
                  </p>

                  <div
                    className="rounded-xl p-4"
                    style={{
                      background: "#fef3c7",
                      borderLeft: "4px solid #e8c040",
                      boxShadow: "2px 2px 0 rgba(42,33,24,0.08)",
                      transform: "rotate(-0.5deg)",
                    }}
                  >
                    <p
                      className="text-sm leading-relaxed mb-1"
                      style={{ color: "#6b5c4a", fontFamily: "var(--font-handwriting)", fontWeight: 600 }}
                    >
                      &ldquo;{step.stat}&rdquo;
                    </p>
                    <p className="text-xs" style={{ color: "#9b8c7a", fontFamily: "var(--font-handwriting)" }}>
                      {step.statSource}
                    </p>
                  </div>

                  <div className="flex gap-2 mt-6">
                    {steps.map((_, j) => (
                      <div
                        key={j}
                        className="h-1.5 rounded-full transition-all duration-300"
                        style={{ width: j === i ? 24 : 8, background: j === i ? "#d95f3b" : "#e8dfd0" }}
                      />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Export — mobile cards / desktop sticky ─────────────────────────────────────

export function StickyStorySection(props: StickyStorySectionProps) {
  return (
    <>
      {/* Mobile only */}
      <div className="lg:hidden">
        <MobileStoryCards steps={props.steps} visual={props.visual} />
      </div>

      {/* Desktop only */}
      <div className="hidden lg:block">
        <DesktopStickyScroll {...props} />
      </div>
    </>
  );
}
