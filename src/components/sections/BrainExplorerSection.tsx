"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useSleepStore } from "@/hooks/useSleepStore";
import { BRAIN_REGIONS, type BrainRegion } from "@/components/visualizations/BrainScene3D";

// Dynamic import — Three.js requires browser APIs (no SSR)
const BrainScene3D = dynamic(
  () =>
    import("@/components/visualizations/BrainScene3D").then((m) => ({
      default: m.BrainScene3D,
    })),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          color: "#9b8c7a",
          fontFamily: "Caveat, cursive",
          fontSize: 16,
        }}
      >
        Loading brain...
      </div>
    ),
  }
);

// ── Region detail panel ───────────────────────────────────────────────────────

function RegionDetail({ region }: { region: BrainRegion }) {
  return (
    <motion.div
      key={region.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* Region header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: region.color,
              boxShadow: `0 0 0 3px ${region.color}28`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 10,
              color: "#9b8c7a",
              fontFamily: "var(--font-handwriting)",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {region.lobe}
          </span>
        </div>
        <h3
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#2a2118",
            fontFamily: "var(--font-display)",
            lineHeight: 1.2,
            margin: 0,
          }}
        >
          {region.name}
        </h3>

        {region.isDeep && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              marginTop: 6,
              fontSize: 11,
              color: "#9b8c7a",
              fontFamily: "var(--font-handwriting)",
              background: "rgba(107,92,74,0.08)",
              padding: "3px 9px",
              borderRadius: 99,
              border: "1px solid rgba(107,92,74,0.14)",
            }}
          >
            <span style={{ fontSize: 13 }}>◎</span> Deep structure — x-ray view active
          </span>
        )}
      </div>

      {/* Sleep role */}
      <p
        style={{
          fontSize: 13,
          color: "#4a3828",
          fontFamily: "var(--font-handwriting)",
          lineHeight: 1.65,
          margin: 0,
          padding: "12px 14px",
          background: `${region.color}0d`,
          borderRadius: 10,
          borderLeft: `3px solid ${region.color}60`,
        }}
      >
        {region.sleepRole}
      </p>

      {/* Effects list */}
      <div>
        <p
          style={{
            fontSize: 10,
            color: "#9b8c7a",
            fontFamily: "var(--font-handwriting)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 8,
          }}
        >
          Effects of sleep deprivation
        </p>
        <div className="space-y-2">
          {region.effects.map((effect) => (
            <div
              key={effect}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: region.color,
                  flexShrink: 0,
                  opacity: 0.75,
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: "#6b5c4a",
                  fontFamily: "var(--font-handwriting)",
                }}
              >
                {effect}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{ color: "#9b8c7a" }}
    >
      <p
        style={{
          fontSize: 14,
          fontFamily: "var(--font-handwriting)",
          lineHeight: 1.6,
          marginBottom: 24,
        }}
      >
        Click any glowing dot to explore how that region is affected by sleep
        loss. The brain rotates freely — drag to look from any angle.
      </p>

      {/* Region quick-pick list */}
      <div className="space-y-2">
        {BRAIN_REGIONS.map((r) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: 0.6,
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: r.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 12,
                color: "#6b5c4a",
                fontFamily: "var(--font-handwriting)",
              }}
            >
              {r.name}
            </span>
            {r.isDeep && (
              <span
                style={{
                  fontSize: 10,
                  color: "#9b8c7a",
                  fontFamily: "var(--font-handwriting)",
                  opacity: 0.7,
                }}
              >
                · deep
              </span>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ── Main section ──────────────────────────────────────────────────────────────

export function BrainExplorerSection() {
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const activeRegion = BRAIN_REGIONS.find((r) => r.id === activeRegionId) ?? null;

  return (
    <section
      id="brain-explorer"
      className="relative py-20 overflow-hidden"
      style={{ background: "#f5f0e8", borderTop: "1px solid #e8dfd0" }}
    >
      {/* Background texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 31px, #e8dfd0 32px)",
          backgroundPositionY: "8px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-base mb-3"
            style={{
              color: "#e8c040",
              fontFamily: "var(--font-handwriting)",
              fontWeight: 700,
            }}
          >
            interactive 3D
          </p>
          <h2
            className="text-4xl lg:text-5xl font-bold mb-4"
            style={{
              color: "#2a2118",
              fontFamily: "var(--font-display)",
              fontVariationSettings: "'opsz' 144",
            }}
          >
            Brain Explorer
          </h2>
          <p
            className="max-w-lg mx-auto leading-relaxed"
            style={{ color: "#6b5c4a" }}
          >
            Drag to rotate · click a region to explore · deep structures reveal
            in x-ray view
          </p>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">
          {/* Brain canvas — takes 3 / 5 columns */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div
              className="warm-card rounded-2xl overflow-hidden"
              style={{
                height: "clamp(300px, 70vw, 560px)",
                background: "linear-gradient(145deg, #fffcf5 0%, #f5f0e8 100%)",
                border: "1px solid #e8dfd0",
                boxShadow:
                  "0 4px 32px rgba(42,33,24,0.08), 0 1px 4px rgba(42,33,24,0.04)",
              }}
            >
              <BrainScene3D
                activeRegionId={activeRegionId}
                onRegionSelect={setActiveRegionId}
              />
            </div>

            {/* Hint below canvas */}
            <p
              style={{
                textAlign: "center",
                fontSize: 12,
                color: "#c4b8a8",
                fontFamily: "var(--font-handwriting)",
                marginTop: 10,
              }}
            >
              Scroll to zoom · drag to orbit · click dots to explore regions
            </p>
          </motion.div>

          {/* Info panel — takes 2 / 5 columns */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <div
              className="warm-card rounded-2xl p-6"
              style={{
                minHeight: 320,
                background: "#fffef9",
                border: "1px solid #e8dfd0",
              }}
            >
              {/* Panel title */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                  paddingBottom: 14,
                  borderBottom: "1px solid #f0ebe3",
                }}
              >
                <p
                  style={{
                    fontSize: 11,
                    color: "#9b8c7a",
                    fontFamily: "var(--font-handwriting)",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    margin: 0,
                  }}
                >
                  {activeRegion ? "Region detail" : "Sleep & the brain"}
                </p>
                {activeRegion && (
                  <button
                    onClick={() => setActiveRegionId(null)}
                    style={{
                      fontSize: 11,
                      color: "#9b8c7a",
                      fontFamily: "var(--font-handwriting)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "2px 6px",
                    }}
                  >
                    ← back
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait">
                {activeRegion ? (
                  <RegionDetail key={activeRegion.id} region={activeRegion} />
                ) : (
                  <EmptyState key="empty" />
                )}
              </AnimatePresence>
            </div>

            {/* Region quick-select buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {BRAIN_REGIONS.map((r) => (
                <button
                  key={r.id}
                  onClick={() =>
                    setActiveRegionId(
                      activeRegionId === r.id ? null : r.id
                    )
                  }
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontFamily: "var(--font-handwriting)",
                    fontWeight: 600,
                    padding: "5px 12px",
                    borderRadius: 99,
                    cursor: "pointer",
                    transition: "all 0.18s",
                    background:
                      activeRegionId === r.id ? `${r.color}18` : "#f5f0e8",
                    color:
                      activeRegionId === r.id ? r.color : "#9b8c7a",
                    border: `1px solid ${
                      activeRegionId === r.id ? `${r.color}40` : "#e8dfd0"
                    }`,
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: r.color,
                      flexShrink: 0,
                    }}
                  />
                  {r.name.split(" ").slice(0, 2).join(" ")}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
