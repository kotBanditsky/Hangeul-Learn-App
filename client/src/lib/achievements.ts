import type { ModuleStats } from "@shared/schema";

export type AchievementCategory =
  | "first_steps"
  | "quiz_master"
  | "input_expert"
  | "perfectionist"
  | "marathon"
  | "specialist"
  | "milestone";

export interface Achievement {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  icon: string; // emoji или название иконки
  rarity: "common" | "rare" | "epic" | "legendary";
  points: number; // очки за достижение
  condition: (stats: {
    hangulStats: ModuleStats;
    syllablesStats: ModuleStats;
    wordsStats: ModuleStats;
    totalScore: number;
    correctAnswers: number;
    incorrectAnswers: number;
    currentStreak?: number;
  }) => boolean;
}

/**
 * Список всех достижений в игре
 */
export const ACHIEVEMENTS: Achievement[] = [
  // === ПЕРВЫЕ ШАГИ (First Steps) ===
  {
    id: "first_quiz",
    category: "first_steps",
    title: "Первая викторина",
    description: "Пройдите свою первую викторину",
    icon: "🎯",
    rarity: "common",
    points: 10,
    condition: (stats) =>
      stats.hangulStats.quizStarts +
        stats.syllablesStats.quizStarts +
        stats.wordsStats.quizStarts >=
      1,
  },
  {
    id: "first_input",
    category: "first_steps",
    title: "Первый ввод",
    description: "Завершите свою первую сессию ввода",
    icon: "⌨️",
    rarity: "common",
    points: 10,
    condition: (stats) =>
      stats.hangulStats.inputStarts +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.inputStarts >=
      1,
  },
  {
    id: "first_perfect",
    category: "first_steps",
    title: "Идеальное начало",
    description: "Получите 100% правильных ответов в любой сессии",
    icon: "⭐",
    rarity: "common",
    points: 25,
    condition: (stats) =>
      stats.hangulStats.quizPerfect +
        stats.hangulStats.inputPerfect +
        stats.syllablesStats.quizPerfect +
        stats.syllablesStats.inputPerfect +
        stats.wordsStats.quizPerfect +
        stats.wordsStats.inputPerfect >=
      1,
  },
  {
    id: "hundred_points",
    category: "first_steps",
    title: "Первая сотня",
    description: "Наберите 100 очков",
    icon: "💯",
    rarity: "common",
    points: 15,
    condition: (stats) => stats.totalScore >= 100,
  },

  // === МАСТЕР ВИКТОРИН (Quiz Master) ===
  {
    id: "quiz_enthusiast",
    category: "quiz_master",
    title: "Любитель викторин",
    description: "Запустите 10 викторин",
    icon: "🎲",
    rarity: "common",
    points: 20,
    condition: (stats) =>
      stats.hangulStats.quizStarts +
        stats.syllablesStats.quizStarts +
        stats.wordsStats.quizStarts >=
      10,
  },
  {
    id: "quiz_veteran",
    category: "quiz_master",
    title: "Ветеран викторин",
    description: "Завершите 25 викторин",
    icon: "🏆",
    rarity: "rare",
    points: 50,
    condition: (stats) =>
      stats.hangulStats.quizCompleted +
        stats.syllablesStats.quizCompleted +
        stats.wordsStats.quizCompleted >=
      25,
  },
  {
    id: "quiz_master",
    category: "quiz_master",
    title: "Мастер викторин",
    description: "Завершите 100 викторин",
    icon: "👑",
    rarity: "epic",
    points: 100,
    condition: (stats) =>
      stats.hangulStats.quizCompleted +
        stats.syllablesStats.quizCompleted +
        stats.wordsStats.quizCompleted >=
      100,
  },
  {
    id: "quiz_legend",
    category: "quiz_master",
    title: "Легенда викторин",
    description: "Завершите 500 викторин",
    icon: "🌟",
    rarity: "legendary",
    points: 250,
    condition: (stats) =>
      stats.hangulStats.quizCompleted +
        stats.syllablesStats.quizCompleted +
        stats.wordsStats.quizCompleted >=
      500,
  },

  // === ЭКСПЕРТ ВВОДА (Input Expert) ===
  {
    id: "input_enthusiast",
    category: "input_expert",
    title: "Любитель ввода",
    description: "Завершите 10 сессий ввода",
    icon: "⌨️",
    rarity: "common",
    points: 20,
    condition: (stats) =>
      stats.hangulStats.inputStarts +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.inputStarts >=
      10,
  },
  {
    id: "input_master",
    category: "input_expert",
    title: "Мастер ввода",
    description: "Завершите 50 сессий ввода",
    icon: "🎹",
    rarity: "rare",
    points: 75,
    condition: (stats) =>
      stats.hangulStats.inputStarts +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.inputStarts >=
      50,
  },
  {
    id: "typing_legend",
    category: "input_expert",
    title: "Легенда набора",
    description: "Завершите 200 сессий ввода",
    icon: "🚀",
    rarity: "epic",
    points: 150,
    condition: (stats) =>
      stats.hangulStats.inputStarts +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.inputStarts >=
      200,
  },

  // === ПЕРФЕКЦИОНИСТ (Perfectionist) ===
  {
    id: "perfect_five",
    category: "perfectionist",
    title: "Пять идеальных",
    description: "Получите 5 идеальных результатов",
    icon: "✨",
    rarity: "rare",
    points: 40,
    condition: (stats) =>
      stats.hangulStats.quizPerfect +
        stats.hangulStats.inputPerfect +
        stats.syllablesStats.quizPerfect +
        stats.syllablesStats.inputPerfect +
        stats.wordsStats.quizPerfect +
        stats.wordsStats.inputPerfect >=
      5,
  },
  {
    id: "perfect_ten",
    category: "perfectionist",
    title: "Десять идеальных",
    description: "Получите 10 идеальных результатов",
    icon: "💎",
    rarity: "epic",
    points: 80,
    condition: (stats) =>
      stats.hangulStats.quizPerfect +
        stats.hangulStats.inputPerfect +
        stats.syllablesStats.quizPerfect +
        stats.syllablesStats.inputPerfect +
        stats.wordsStats.quizPerfect +
        stats.wordsStats.inputPerfect >=
      10,
  },
  {
    id: "perfectionist",
    category: "perfectionist",
    title: "Перфекционист",
    description: "Получите 25 идеальных результатов",
    icon: "🏅",
    rarity: "legendary",
    points: 200,
    condition: (stats) =>
      stats.hangulStats.quizPerfect +
        stats.hangulStats.inputPerfect +
        stats.syllablesStats.quizPerfect +
        stats.syllablesStats.inputPerfect +
        stats.wordsStats.quizPerfect +
        stats.wordsStats.inputPerfect >=
      25,
  },

  // === МАРАФОНЕЦ (Marathon) ===
  {
    id: "thousand_answers",
    category: "marathon",
    title: "Тысяча ответов",
    description: "Дайте 1000 правильных ответов",
    icon: "🎯",
    rarity: "rare",
    points: 60,
    condition: (stats) => stats.correctAnswers >= 1000,
  },
  {
    id: "five_thousand_answers",
    category: "marathon",
    title: "Пять тысяч ответов",
    description: "Дайте 5000 правильных ответов",
    icon: "🔥",
    rarity: "epic",
    points: 120,
    condition: (stats) => stats.correctAnswers >= 5000,
  },
  {
    id: "ten_thousand_answers",
    category: "marathon",
    title: "Десять тысяч ответов",
    description: "Дайте 10000 правильных ответов",
    icon: "🌟",
    rarity: "legendary",
    points: 300,
    condition: (stats) => stats.correctAnswers >= 10000,
  },

  // === СПЕЦИАЛИСТ (Specialist) ===
  {
    id: "hangul_specialist",
    category: "specialist",
    title: "Специалист хангыля",
    description: "Дайте 500 правильных ответов по хангылю",
    icon: "한",
    rarity: "rare",
    points: 50,
    condition: (stats) =>
      stats.hangulStats.quizCorrectAnswers +
        stats.hangulStats.inputCorrectAnswers >=
      500,
  },
  {
    id: "syllables_specialist",
    category: "specialist",
    title: "Специалист слогов",
    description: "Дайте 500 правильных ответов по слогам",
    icon: "가",
    rarity: "rare",
    points: 50,
    condition: (stats) =>
      stats.syllablesStats.quizCorrectAnswers +
        stats.syllablesStats.inputCorrectAnswers >=
      500,
  },
  {
    id: "words_specialist",
    category: "specialist",
    title: "Специалист слов",
    description: "Дайте 500 правильных ответов по словам",
    icon: "단어",
    rarity: "rare",
    points: 50,
    condition: (stats) =>
      stats.wordsStats.quizCorrectAnswers +
        stats.wordsStats.inputCorrectAnswers >=
      500,
  },

  // === ВЕХИ (Milestones) ===
  {
    id: "thousand_points",
    category: "milestone",
    title: "Тысяча очков",
    description: "Наберите 1000 очков",
    icon: "🎊",
    rarity: "rare",
    points: 50,
    condition: (stats) => stats.totalScore >= 1000,
  },
  {
    id: "five_thousand_points",
    category: "milestone",
    title: "Пять тысяч очков",
    description: "Наберите 5000 очков",
    icon: "🎉",
    rarity: "epic",
    points: 100,
    condition: (stats) => stats.totalScore >= 5000,
  },
  {
    id: "ten_thousand_points",
    category: "milestone",
    title: "Десять тысяч очков",
    description: "Наберите 10000 очков",
    icon: "🏆",
    rarity: "legendary",
    points: 200,
    condition: (stats) => stats.totalScore >= 10000,
  },
  {
    id: "week_streak",
    category: "milestone",
    title: "Недельный стрик",
    description: "Занимайтесь 7 дней подряд",
    icon: "🔥",
    rarity: "rare",
    points: 60,
    condition: (stats) => (stats.currentStreak || 0) >= 7,
  },

  // === ДОПОЛНИТЕЛЬНЫЕ ДОСТИЖЕНИЯ ===
  {
    id: "accuracy_master",
    category: "perfectionist",
    title: "Мастер точности",
    description: "Достигните 90% точности при 100+ ответах",
    icon: "🎯",
    rarity: "epic",
    points: 100,
    condition: (stats) => {
      const totalAnswers = stats.correctAnswers + stats.incorrectAnswers;
      return totalAnswers >= 100 && stats.correctAnswers / totalAnswers >= 0.9;
    },
  },
  {
    id: "balanced_learner",
    category: "specialist",
    title: "Сбалансированный ученик",
    description: "Дайте по 100 правильных ответов в каждом модуле",
    icon: "⚖️",
    rarity: "rare",
    points: 75,
    condition: (stats) =>
      stats.hangulStats.quizCorrectAnswers +
        stats.hangulStats.inputCorrectAnswers >=
        100 &&
      stats.syllablesStats.quizCorrectAnswers +
        stats.syllablesStats.inputCorrectAnswers >=
        100 &&
      stats.wordsStats.quizCorrectAnswers +
        stats.wordsStats.inputCorrectAnswers >=
        100,
  },
  {
    id: "quiz_input_master",
    category: "marathon",
    title: "Мастер викторин и ввода",
    description: "Завершите по 20 викторин и сессий ввода",
    icon: "🎭",
    rarity: "rare",
    points: 60,
    condition: (stats) => {
      const totalQuizzes =
        stats.hangulStats.quizCompleted +
        stats.syllablesStats.quizCompleted +
        stats.wordsStats.quizCompleted;
      const totalInputs =
        stats.hangulStats.inputStarts +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.inputStarts;
      return totalQuizzes >= 20 && totalInputs >= 20;
    },
  },
  {
    id: "hangul_perfectionist",
    category: "perfectionist",
    title: "Перфекционист хангыля",
    description: "Получите 10 идеальных результатов по хангылю",
    icon: "💫",
    rarity: "epic",
    points: 80,
    condition: (stats) =>
      stats.hangulStats.quizPerfect + stats.hangulStats.inputPerfect >= 10,
  },
  {
    id: "dedication",
    category: "marathon",
    title: "Преданность",
    description: "Завершите 50 сессий любого типа",
    icon: "💪",
    rarity: "rare",
    points: 50,
    condition: (stats) => {
      const totalSessions =
        stats.hangulStats.quizCompleted +
        stats.hangulStats.inputStarts +
        stats.syllablesStats.quizCompleted +
        stats.syllablesStats.inputStarts +
        stats.wordsStats.quizCompleted +
        stats.wordsStats.inputStarts;
      return totalSessions >= 50;
    },
  },
  {
    id: "explorer",
    category: "first_steps",
    title: "Исследователь",
    description:
      "Попробуйте все типы сессий (викторины и ввод для всех модулей)",
    icon: "🗺️",
    rarity: "common",
    points: 30,
    condition: (stats) =>
      stats.hangulStats.quizStarts >= 1 &&
      stats.hangulStats.inputStarts >= 1 &&
      stats.syllablesStats.quizStarts >= 1 &&
      stats.syllablesStats.inputStarts >= 1 &&
      stats.wordsStats.quizStarts >= 1 &&
      stats.wordsStats.inputStarts >= 1,
  },
];

/**
 * Получить достижения по категории
 */
export function getAchievementsByCategory(
  category: AchievementCategory
): Achievement[] {
  return ACHIEVEMENTS.filter(
    (achievement) => achievement.category === category
  );
}

/**
 * Проверить какие достижения пользователь заслужил
 */
export function checkAchievements(
  stats: {
    hangulStats: ModuleStats;
    syllablesStats: ModuleStats;
    wordsStats: ModuleStats;
    totalScore: number;
    correctAnswers: number;
    incorrectAnswers: number;
    currentStreak?: number;
  },
  unlockedAchievements: string[] = []
): Achievement[] {
  return ACHIEVEMENTS.filter(
    (achievement) =>
      !unlockedAchievements.includes(achievement.id) &&
      achievement.condition(stats)
  );
}

/**
 * Получить цвет редкости достижения
 */
export function getRarityColor(rarity: Achievement["rarity"]): string {
  switch (rarity) {
    case "common":
      return "text-gray-600 dark:text-gray-400";
    case "rare":
      return "text-blue-600 dark:text-blue-400";
    case "epic":
      return "text-purple-600 dark:text-purple-400";
    case "legendary":
      return "text-yellow-600 dark:text-yellow-400";
    default:
      return "text-gray-600 dark:text-gray-400";
  }
}

/**
 * Получить цвет фона редкости достижения
 */
export function getRarityBgColor(rarity: Achievement["rarity"]): string {
  switch (rarity) {
    case "common":
      return "bg-gray-100 dark:bg-gray-800/50";
    case "rare":
      return "bg-blue-100 dark:bg-blue-900/30";
    case "epic":
      return "bg-purple-100 dark:bg-purple-900/30";
    case "legendary":
      return "bg-yellow-100 dark:bg-yellow-900/30";
    default:
      return "bg-gray-100 dark:bg-gray-800/50";
  }
}
