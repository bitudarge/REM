"use client";

import { create } from "zustand";
import type { SleepState, SleepInputs } from "@/types/sleep";
import {
  computeAllScores,
  generateInterpretation,
  getRestedBaseline,
} from "@/lib/sleepModel";

// ─── Default Inputs ───────────────────────────────────────────────────────────

const DEFAULT_INPUTS: SleepInputs = {
  hoursLastNight: 7,
  sleepQuality: 6,
  night1Hours: 7,
  night2Hours: 6.5,
  night3Hours: 7,
  stressLevel: 5,
  caffeineIntake: 2,
  bedtimeConsistency: 6,
};

// ─── Compute initial scores ───────────────────────────────────────────────────

const initialScores = computeAllScores(DEFAULT_INPUTS);
const initialInterpretation = generateInterpretation(initialScores, DEFAULT_INPUTS);

// ─── Store Interface ──────────────────────────────────────────────────────────

interface SleepStore extends SleepState {
  setHeroHours: (hours: number) => void;
  updateInputs: (inputs: SleepInputs) => void;
  submitForm: (inputs: SleepInputs) => void;
  toggleRecovery: () => void;
  getBaseline: () => ReturnType<typeof getRestedBaseline>;
}

// ─── Zustand Store ────────────────────────────────────────────────────────────

export const useSleepStore = create<SleepStore>((set, get) => ({
  inputs: DEFAULT_INPUTS,
  scores: initialScores,
  interpretation: initialInterpretation,
  heroHours: 7,
  showRecovery: false,
  hasSubmitted: false,

  setHeroHours: (hours) => {
    set({ heroHours: hours });
  },

  updateInputs: (inputs) => {
    const scores = computeAllScores(inputs);
    const interpretation = generateInterpretation(scores, inputs);
    set({ inputs, scores, interpretation });
  },

  submitForm: (inputs) => {
    const scores = computeAllScores(inputs);
    const interpretation = generateInterpretation(scores, inputs);
    set({ inputs, scores, interpretation, hasSubmitted: true, heroHours: inputs.hoursLastNight });
  },

  toggleRecovery: () => {
    set((state) => ({ showRecovery: !state.showRecovery }));
  },

  getBaseline: () => getRestedBaseline(),
}));
