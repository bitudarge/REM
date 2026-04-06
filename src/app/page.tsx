"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCharacter } from "@/components/ui/BrainCharacter";
import { ProgressIndicator } from "@/components/ui/ProgressIndicator";
import { HeroSection } from "@/components/sections/HeroSection";
import { NightInputSection } from "@/components/sections/NightInputSection";
import { YourResultsSection } from "@/components/sections/YourResultsSection";
import { WhySleepSection } from "@/components/sections/WhySleepSection";
import { BrainExplorerSection } from "@/components/sections/BrainExplorerSection";
import { SleepDebtLabSection } from "@/components/sections/SleepDebtLabSection";
import { CompareSection } from "@/components/sections/CompareSection";
import { RecoverySection } from "@/components/sections/RecoverySection";
import { FooterMethodology } from "@/components/FooterMethodology";

// ─── Interstitial Divider ─────────────────────────────────────────────────────

function Interstitial({
  numeral,
  annotation,
}: {
  numeral: string;
  annotation: string;
}) {
  return (
    <div
      className="relative overflow-hidden py-12"
      style={{
        background: "linear-gradient(180deg, #faf6ef 0%, #fffef9 50%, #faf6ef 100%)",
        borderTop: "1px solid #e8dfd0",
        borderBottom: "1px solid #e8dfd0",
      }}
    >
      {/* Huge background numeral */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
        style={{
          fontSize: "clamp(8rem, 20vw, 14rem)",
          color: "#2a2118",
          opacity: 0.04,
          fontFamily: "var(--font-display)",
          fontVariationSettings: "'opsz' 144",
          fontWeight: 900,
          lineHeight: 1,
        }}
      >
        {numeral}
      </div>

      {/* Torn edge top */}
      <svg
        className="absolute top-0 left-0 right-0 w-full pointer-events-none"
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        style={{ height: 18 }}
      >
        <path
          d="M0,18 C60,8 120,16 180,10 C240,4 300,14 360,8 C420,2 480,14 540,9 C600,4 660,15 720,9 C780,3 840,14 900,8 C960,2 1020,13 1080,8 C1140,3 1180,12 1200,8 L1200,0 L0,0 Z"
          fill="#faf6ef"
        />
      </svg>

      {/* Handwriting annotation */}
      <motion.p
        className="relative z-10 text-center text-xl lg:text-2xl"
        style={{
          color: "#9b8c7a",
          fontFamily: "Caveat, cursive",
          fontWeight: 600,
        }}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        {annotation}
      </motion.p>

      {/* Decorative line */}
      <motion.div
        className="relative z-10 mx-auto mt-4"
        style={{ width: 60, height: 1, background: "#d4c9b8" }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      />

      {/* Torn edge bottom */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full pointer-events-none"
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        style={{ height: 18 }}
      >
        <path
          d="M0,0 C60,10 120,2 180,8 C240,14 300,4 360,10 C420,16 480,4 540,9 C600,14 660,3 720,9 C780,15 840,4 900,10 C960,16 1020,5 1080,10 C1140,15 1180,6 1200,10 L1200,18 L0,18 Z"
          fill="#faf6ef"
        />
      </svg>
    </div>
  );
}

// ─── Loading Screen ───────────────────────────────────────────────────────────

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: "#faf6ef" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
    >
      {/* Floating brain character */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        className="mb-6"
      >
        <BrainCharacter sleepHours={6} size={120} animate={false} />
      </motion.div>

      {/* ZZZ floaties */}
      {["z", "z", "Z"].map((z, i) => (
        <motion.span
          key={i}
          className="absolute font-bold select-none pointer-events-none"
          style={{
            color: "#d95f3b",
            fontFamily: "Caveat, cursive",
            fontSize: 14 + i * 5,
            left: `calc(50% + ${20 + i * 16}px)`,
            top: `calc(50% - ${60 + i * 22}px)`,
          }}
          animate={{
            opacity: [0, 0.8, 0],
            y: [0, -20, -40],
            x: [0, 4, 8],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.5,
          }}
        >
          {z}
        </motion.span>
      ))}

      <motion.p
        className="text-sm"
        style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive" }}
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        waking up your brain story...
      </motion.p>

      <div
        className="absolute bottom-12 left-1/2 -translate-x-1/2 w-32 h-px"
        style={{ background: "#d4c9b8" }}
      />
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <LoadingScreen onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isLoading && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <ProgressIndicator />

            {/* Input first */}
            <HeroSection />

            <Interstitial numeral="01" annotation="let's start with you" />

            <NightInputSection />
            <YourResultsSection />

            <Interstitial numeral="02" annotation="here's what's actually happening" />

            {/* Science & exploration */}
            <WhySleepSection />

            <Interstitial numeral="03" annotation="the anatomy of a bad night" />

            <BrainExplorerSection />

            <Interstitial numeral="04" annotation="it compounds." />

            <SleepDebtLabSection />
            <CompareSection />

            <Interstitial numeral="05" annotation="the good news..." />

            <RecoverySection />

            <FooterMethodology />
          </motion.main>
        )}
      </AnimatePresence>
    </>
  );
}
