/**
 * Sleep Impact Model
 *
 * Computes modeled estimates of cognitive/emotional metrics from sleep inputs.
 * All outputs are educational approximations based on patterns from sleep
 * research literature. They are NOT diagnostic tools or medical assessments.
 *
 * Key research inspirations:
 *   - Van Dongen et al. (2003): cumulative sleep debt & performance
 *   - Yoo et al. (2007): amygdala reactivity under sleep deprivation
 *   - Walker & Stickgold (2004): sleep and memory consolidation
 *   - Dawson & Reid (1997): sleep deprivation and alcohol equivalence
 *
 * Plug-in point: Replace these heuristic functions with regression models
 * fitted to the OpenNeuro / Aperture Neuro datasets for more accurate outputs.
 */

import type { SleepInputs, SleepScores, ScoreInterpretation, SleepBaseline } from "@/types/sleep";

// ─── Constants ────────────────────────────────────────────────────────────────

const OPTIMAL_HOURS = 8;
const OPTIMAL_QUALITY = 8;
const MAX_CAFFEINE_BENEFIT = 8; // score points
const CAFFEINE_BENEFIT_PER_CUP = 3.5;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function computeHoursDeficit(hours: number): number {
  return Math.max(0, OPTIMAL_HOURS - hours);
}

function qualityBonus(quality: number): number {
  return (quality - OPTIMAL_QUALITY) * 1.5;
}

function caffeineEffect(cups: number): number {
  return Math.min(cups * CAFFEINE_BENEFIT_PER_CUP, MAX_CAFFEINE_BENEFIT);
}

function stressPenalty(stress: number): number {
  // stress 1–10, penalty grows non-linearly
  return Math.pow(stress / 10, 1.3) * 20;
}

function bedtimeBonus(consistency: number): number {
  return (consistency - 5) * 0.8;
}

// ─── Score Functions ──────────────────────────────────────────────────────────

/**
 * Vigilance / Sustained Attention Score (0–100)
 * Most directly impacted by hours slept. Each hour below 8 costs ~11 points.
 * Caffeine provides meaningful but limited benefit.
 */
export function computeVigilance(inputs: SleepInputs): number {
  const deficit = computeHoursDeficit(inputs.hoursLastNight);
  const base = 100 - deficit * 11;
  const withQuality = base + qualityBonus(inputs.sleepQuality) * 0.4;
  const withCaffeine = withQuality + caffeineEffect(inputs.caffeineIntake) * 0.9;
  const withStress = withCaffeine - stressPenalty(inputs.stressLevel) * 0.5;
  const withConsistency = withStress + bedtimeBonus(inputs.bedtimeConsistency) * 0.5;
  return clamp(withConsistency);
}

/**
 * Memory Consolidation Score (0–100)
 * Quality and hours both matter. REM sleep (approximated by quality) is key.
 * Stress and caffeine (which disrupts deep sleep) modestly hurt memory.
 */
export function computeMemory(inputs: SleepInputs): number {
  const deficit = computeHoursDeficit(inputs.hoursLastNight);
  const base = 100 - deficit * 9.5;
  const withQuality = base + qualityBonus(inputs.sleepQuality) * 0.7;
  // Caffeine slightly hurts memory (disrupts deep sleep architecture)
  const withCaffeine = withQuality - Math.max(0, inputs.caffeineIntake - 2) * 1.2;
  const withStress = withCaffeine - stressPenalty(inputs.stressLevel) * 0.6;
  const withConsistency = withStress + bedtimeBonus(inputs.bedtimeConsistency) * 0.8;
  return clamp(withConsistency);
}

/**
 * Mood Stability Score (0–100)
 * Strongly affected by stress + quality. Sleep debt has compounding effect.
 * Even partial sleep restriction significantly heightens emotional reactivity.
 */
export function computeMoodStability(inputs: SleepInputs): number {
  const deficit = computeHoursDeficit(inputs.hoursLastNight);
  const base = 100 - deficit * 13;
  const withQuality = base + qualityBonus(inputs.sleepQuality) * 0.9;
  const withStress = withQuality - stressPenalty(inputs.stressLevel) * 0.9;
  const withConsistency = withStress + bedtimeBonus(inputs.bedtimeConsistency) * 0.6;
  return clamp(withConsistency);
}

/**
 * Reaction Time Score (0–100)
 * Similar to vigilance. Caffeine has the strongest effect here.
 * High stress paradoxically reduces net reaction benefit from caffeine.
 */
export function computeReactionTime(inputs: SleepInputs): number {
  const deficit = computeHoursDeficit(inputs.hoursLastNight);
  const base = 100 - deficit * 10;
  const withQuality = base + qualityBonus(inputs.sleepQuality) * 0.3;
  const withCaffeine = withQuality + caffeineEffect(inputs.caffeineIntake) * 1.1;
  const withStress = withCaffeine - stressPenalty(inputs.stressLevel) * 0.4;
  return clamp(withStress);
}

/**
 * Cumulative Sleep Debt (hours)
 * Deficit across last 4 nights compared to 8h/night optimal.
 */
export function computeSleepDebt(inputs: SleepInputs): number {
  const nights = [
    inputs.hoursLastNight,
    inputs.night1Hours,
    inputs.night2Hours,
    inputs.night3Hours,
  ];
  const totalDebt = nights.reduce((acc, h) => acc + Math.max(0, OPTIMAL_HOURS - h), 0);
  return Math.round(totalDebt * 10) / 10;
}

/**
 * Overall Wellbeing Score (weighted composite)
 */
export function computeOverallWellbeing(scores: Omit<SleepScores, "overallWellbeing" | "sleepDebt">): number {
  return clamp(
    scores.vigilance * 0.3 +
    scores.memory * 0.2 +
    scores.moodStability * 0.3 +
    scores.reactionTime * 0.2
  );
}

// ─── Main Model Entry Point ───────────────────────────────────────────────────

export function computeAllScores(inputs: SleepInputs): SleepScores {
  const vigilance = computeVigilance(inputs);
  const memory = computeMemory(inputs);
  const moodStability = computeMoodStability(inputs);
  const reactionTime = computeReactionTime(inputs);
  const sleepDebt = computeSleepDebt(inputs);
  const overallWellbeing = computeOverallWellbeing({ vigilance, memory, moodStability, reactionTime });

  return { vigilance, memory, moodStability, reactionTime, overallWellbeing, sleepDebt };
}

// ─── Baseline (well-rested reference) ────────────────────────────────────────

export function getRestedBaseline(): SleepBaseline {
  const inputs: SleepInputs = {
    hoursLastNight: 8,
    sleepQuality: 8,
    night1Hours: 8,
    night2Hours: 8,
    night3Hours: 8,
    stressLevel: 3,
    caffeineIntake: 1,
    bedtimeConsistency: 8,
  };
  const scores = computeAllScores(inputs);
  return { ...scores, label: "Well-rested baseline" };
}

export function getRecoveryScores(currentInputs: SleepInputs): SleepScores {
  const recoveryInputs: SleepInputs = {
    ...currentInputs,
    hoursLastNight: 8,
    sleepQuality: Math.max(currentInputs.sleepQuality, 7),
  };
  return computeAllScores(recoveryInputs);
}

// ─── Interpretation Text Generator ───────────────────────────────────────────

function getScoreLabel(score: number): string {
  if (score >= 85) return "strong";
  if (score >= 70) return "good";
  if (score >= 55) return "moderate";
  if (score >= 40) return "reduced";
  return "significantly reduced";
}

export function generateInterpretation(scores: SleepScores, inputs: SleepInputs): ScoreInterpretation {
  const hoursNote = inputs.hoursLastNight < 7
    ? `After ${inputs.hoursLastNight} hours of sleep,`
    : `With ${inputs.hoursLastNight} hours of sleep,`;

  const vigilanceLabel = getScoreLabel(scores.vigilance);
  const memoryLabel = getScoreLabel(scores.memory);
  const moodLabel = getScoreLabel(scores.moodStability);
  const rtLabel = getScoreLabel(scores.reactionTime);

  return {
    vigilance:
      scores.vigilance >= 80
        ? `${hoursNote} your modeled vigilance is ${vigilanceLabel}. Sustaining focused attention should feel relatively natural today.`
        : `${hoursNote} your modeled vigilance is ${vigilanceLabel}. Sustained attention tasks may feel effortful — brief breaks can help.`,

    memory:
      scores.memory >= 75
        ? `Memory consolidation looks ${memoryLabel} today. New information should encode reasonably well.`
        : `Memory consolidation may be ${memoryLabel} today. Important learning may benefit from review or being scheduled for later.`,

    moodStability:
      scores.moodStability >= 75
        ? `Your modeled mood stability is ${moodLabel}. Emotional regulation should feel within your normal range today.`
        : `Your modeled mood stability is ${moodLabel}. You may find yourself more reactive to stress or negative stimuli than usual — this is a known effect of sleep reduction.`,

    reactionTime:
      scores.reactionTime >= 75
        ? `Your modeled reaction speed is ${rtLabel}. Quick-response tasks should feel manageable today.`
        : `Your modeled reaction speed appears ${rtLabel}. Tasks requiring fast responses — including driving — may feel less reliable today.`,

    sleepDebt:
      scores.sleepDebt <= 1
        ? `Your sleep debt is minimal at ${scores.sleepDebt}h. You're operating close to your baseline.`
        : scores.sleepDebt <= 4
        ? `You've accumulated approximately ${scores.sleepDebt} hours of sleep debt over the past 4 nights. Recovery typically requires several nights of adequate sleep.`
        : `Your estimated sleep debt is ${scores.sleepDebt} hours — a notable cumulative deficit. Performance may be impaired even if you don't feel particularly tired.`,

    overall:
      scores.overallWellbeing >= 80
        ? `Overall, your modeled cognitive profile looks ${getScoreLabel(scores.overallWellbeing)} today. Consistent sleep at this level supports healthy brain function.`
        : `Overall, your modeled cognitive profile is ${getScoreLabel(scores.overallWellbeing)} today. Compared with a well-rested state, you may notice reduced sharpness across multiple areas. Small, consistent improvements in sleep tend to have compounding benefits.`,
  };
}

// ─── Hero Slider Quick Estimates ─────────────────────────────────────────────

/** Fast single-input estimates for the hero slider visualization */
export function heroEstimates(hours: number) {
  const deficit = Math.max(0, OPTIMAL_HOURS - hours);
  return {
    vigilance: clamp(100 - deficit * 11),
    moodStability: clamp(100 - deficit * 13),
    reactionTime: clamp(100 - deficit * 10),
    brainGlowIntensity: clamp((hours / OPTIMAL_HOURS) * 100, 10, 100),
  };
}
