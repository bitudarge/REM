// ─── Sleep Input Types ───────────────────────────────────────────────────────

export interface SleepInputs {
  hoursLastNight: number;       // 3–10
  sleepQuality: number;         // 1–10
  night1Hours: number;          // hours, 2 nights ago
  night2Hours: number;          // hours, 3 nights ago
  night3Hours: number;          // hours, 4 nights ago
  stressLevel: number;          // 1–10
  caffeineIntake: number;       // cups (0–8)
  bedtimeConsistency: number;   // 1–10 (10 = very consistent)
}

// ─── Sleep Output / Scores ───────────────────────────────────────────────────

export interface SleepScores {
  vigilance: number;            // 0–100
  memory: number;               // 0–100
  moodStability: number;        // 0–100
  reactionTime: number;         // 0–100 (higher = faster / better)
  overallWellbeing: number;     // 0–100 (composite)
  sleepDebt: number;            // hours (0–20+)
}

export interface SleepBaseline {
  vigilance: number;
  memory: number;
  moodStability: number;
  reactionTime: number;
  overallWellbeing: number;
  sleepDebt: number;
  label: string;
}

// ─── Interpretation Text ─────────────────────────────────────────────────────

export interface ScoreInterpretation {
  vigilance: string;
  memory: string;
  moodStability: string;
  reactionTime: string;
  sleepDebt: string;
  overall: string;
}

// ─── Brain Region ─────────────────────────────────────────────────────────────

export interface BrainRegion {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  sleepEffect: string;
  color: string;
  glowColor: string;
  metricId: keyof SleepScores;
}

// ─── Narrative Chapter ───────────────────────────────────────────────────────

export interface NarrativeChapter {
  id: string;
  title: string;
  subtitle: string;
  step: number;
  bodyText: string;
  stat: string;
  statSource: string;
  visualHint: string;
  annotation: {
    x: number;
    y: number;
    text: string;
    type: string;
  };
}

// ─── Comparison Data ──────────────────────────────────────────────────────────

export interface ComparisonDataPoint {
  label: string;
  hours: number;
  vigilance: number;
  memory: number;
  moodStability: number;
  reactionTime: number;
  isUser?: boolean;
}

// ─── Heatmap Cell ────────────────────────────────────────────────────────────

export interface HeatmapCell {
  hours: number;
  stress: number;
  vigilance: number;
}

// ─── Global Sleep State ──────────────────────────────────────────────────────

export interface SleepState {
  inputs: SleepInputs;
  scores: SleepScores;
  interpretation: ScoreInterpretation;
  heroHours: number;          // Live value from hero slider (3–10)
  showRecovery: boolean;      // Toggle: "what if I sleep 8h tonight?"
  hasSubmitted: boolean;      // Whether the form has been used
}
