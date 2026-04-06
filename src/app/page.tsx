"use client";

import { motion } from "framer-motion";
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

function Interstitial({ numeral, annotation }: { numeral: string; annotation: string }) {
  return (
    <div
      className="relative overflow-hidden py-12"
      style={{
        background: "linear-gradient(180deg, #faf6ef 0%, #fffef9 50%, #faf6ef 100%)",
        borderTop: "1px solid #e8dfd0",
        borderBottom: "1px solid #e8dfd0",
      }}
    >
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
      <svg className="absolute top-0 left-0 right-0 w-full pointer-events-none" viewBox="0 0 1200 18" preserveAspectRatio="none" style={{ height: 18 }}>
        <path d="M0,18 C60,8 120,16 180,10 C240,4 300,14 360,8 C420,2 480,14 540,9 C600,4 660,15 720,9 C780,3 840,14 900,8 C960,2 1020,13 1080,8 C1140,3 1180,12 1200,8 L1200,0 L0,0 Z" fill="#faf6ef" />
      </svg>
      <motion.p
        className="relative z-10 text-center text-xl lg:text-2xl"
        style={{ color: "#9b8c7a", fontFamily: "Caveat, cursive", fontWeight: 600 }}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        {annotation}
      </motion.p>
      <motion.div
        className="relative z-10 mx-auto mt-4"
        style={{ width: 60, height: 1, background: "#d4c9b8" }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      />
      <svg className="absolute bottom-0 left-0 right-0 w-full pointer-events-none" viewBox="0 0 1200 18" preserveAspectRatio="none" style={{ height: 18 }}>
        <path d="M0,0 C60,10 120,2 180,8 C240,14 300,4 360,10 C420,16 480,4 540,9 C600,14 660,3 720,9 C780,15 840,4 900,10 C960,16 1020,5 1080,10 C1140,15 1180,6 1200,10 L1200,18 L0,18 Z" fill="#faf6ef" />
      </svg>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <main>
      <ProgressIndicator />

      <HeroSection />

      <Interstitial numeral="01" annotation="let's start with you" />

      <NightInputSection />
      <YourResultsSection />

      <Interstitial numeral="02" annotation="here's what's actually happening" />

      <WhySleepSection />

      <Interstitial numeral="03" annotation="the anatomy of a bad night" />

      <BrainExplorerSection />

      <Interstitial numeral="04" annotation="it compounds." />

      <SleepDebtLabSection />
      <CompareSection />

      <Interstitial numeral="05" annotation="the good news..." />

      <RecoverySection />

      <FooterMethodology />
    </main>
  );
}
