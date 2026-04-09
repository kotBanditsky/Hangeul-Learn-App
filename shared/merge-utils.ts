import type { UserProgress, ModuleStats } from "./schema";

/** Parse a date value — accepts Date, string, or null */
function parseDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Merges achievement arrays, deduplicating by ID
 */
function mergeAchievements(
  existing: string[] | undefined,
  incoming: string[] | undefined
): string[] {
  const merged = new Set(existing || []);
  if (incoming) {
    for (const item of incoming) merged.add(item);
  }
  return Array.from(merged);
}

/**
 * Deep merge for UserProgress objects
 * Handles nested objects and arrays properly to prevent data loss
 */
export function mergeUserProgress(
  existing: UserProgress | null | undefined,
  incoming: Partial<UserProgress>
): UserProgress {
  // Initialize with defaults if no existing progress
  const base: UserProgress = existing || {
    userId: incoming.userId || "demo-user",
    totalScore: 0,
    streakDays: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    hangulLearned: 0,
    wordsLearned: 0,
    lastStudyDate: null,
  };

  // Merge primitive fields - use incoming if present (including 0), else keep existing
  const merged: UserProgress = {
    ...base,
    userId: incoming.userId !== undefined ? incoming.userId : base.userId,
    totalScore: incoming.totalScore !== undefined ? incoming.totalScore : base.totalScore,
    streakDays: incoming.streakDays !== undefined ? incoming.streakDays : base.streakDays,
    correctAnswers: incoming.correctAnswers !== undefined ? incoming.correctAnswers : base.correctAnswers,
    incorrectAnswers: incoming.incorrectAnswers !== undefined ? incoming.incorrectAnswers : base.incorrectAnswers,
    hangulLearned: incoming.hangulLearned !== undefined ? incoming.hangulLearned : base.hangulLearned,
    syllablesLearned: incoming.syllablesLearned !== undefined ? incoming.syllablesLearned : (base.syllablesLearned ?? 0),
    wordsLearned: incoming.wordsLearned !== undefined ? incoming.wordsLearned : base.wordsLearned,
    // Parse and merge lastStudyDate properly
    lastStudyDate: incoming.lastStudyDate !== undefined 
      ? parseDate(incoming.lastStudyDate)
      : parseDate(base.lastStudyDate),
  };

  // Merge nested ModuleStats objects
  // If incoming stats are provided, they are already calculated as full updated stats
  // (not deltas), so we replace them. Otherwise, we keep the base stats or create defaults.
  if (incoming.hangulStats !== undefined) {
    merged.hangulStats = incoming.hangulStats;
  } else if (base.hangulStats) {
    merged.hangulStats = base.hangulStats;
  } else {
    // Initialize with defaults if neither exists
    merged.hangulStats = createDefaultModuleStats();
  }

  if (incoming.syllablesStats !== undefined) {
    merged.syllablesStats = incoming.syllablesStats;
  } else if (base.syllablesStats) {
    merged.syllablesStats = base.syllablesStats;
  } else {
    merged.syllablesStats = createDefaultModuleStats();
  }

  if (incoming.wordsStats !== undefined) {
    merged.wordsStats = incoming.wordsStats;
  } else if (base.wordsStats) {
    merged.wordsStats = base.wordsStats;
  } else {
    merged.wordsStats = createDefaultModuleStats();
  }

  // Merge achievement arrays with deduplication
  merged.unlockedAchievements = mergeAchievements(
    base.unlockedAchievements,
    incoming.unlockedAchievements
  );

  // Merge achievement points (use incoming if present, else keep existing)
  merged.achievementPoints = incoming.achievementPoints ?? base.achievementPoints;

  // Ensure no negative values
  merged.totalScore = Math.max(0, merged.totalScore);
  merged.streakDays = Math.max(0, merged.streakDays);
  merged.correctAnswers = Math.max(0, merged.correctAnswers);
  merged.incorrectAnswers = Math.max(0, merged.incorrectAnswers);
  merged.hangulLearned = Math.max(0, merged.hangulLearned);
  merged.syllablesLearned = Math.max(0, merged.syllablesLearned || 0);
  merged.wordsLearned = Math.max(0, merged.wordsLearned);
  merged.achievementPoints = Math.max(0, merged.achievementPoints || 0);

  return merged;
}

/**
 * Creates default ModuleStats object
 */
export function createDefaultModuleStats(): ModuleStats {
  return {
    quizStarts: 0,
    quizCompleted: 0,
    quizPerfect: 0,
    quizCorrectAnswers: 0,
    quizTotalAnswers: 0,
    inputStarts: 0,
    inputCompleted: 0,
    inputPerfect: 0,
    inputCorrectAnswers: 0,
    inputTotalAnswers: 0,
  };
}

/**
 * Creates default UserProgress object
 */
export function createDefaultUserProgress(userId: string): UserProgress {
  return {
    userId,
    totalScore: 0,
    streakDays: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    hangulLearned: 0,
    syllablesLearned: 0,
    wordsLearned: 0,
    lastStudyDate: null,
    hangulStats: createDefaultModuleStats(),
    syllablesStats: createDefaultModuleStats(),
    wordsStats: createDefaultModuleStats(),
    unlockedAchievements: [],
    achievementPoints: 0,
  };
}
