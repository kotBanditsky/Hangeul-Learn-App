/**
 * Централизованная система расчета прогресса для всех модулей
 * Обеспечивает единообразие и корректность расчетов прогресса
 */

import type { ModuleStats, UserProgress } from "@shared/schema";

/**
 * Конфигурация прогресса для каждого типа модуля
 * Определяет, сколько правильных ответов нужно для 100% прогресса
 * Weight используется для уменьшения эффективного порога (делая input более ценным)
 */
const MODULE_PROGRESS_CONFIG = {
  hangul: {
    quiz: { maxAnswers: 3000, weight: 1.0 },    // ~300 викторин по 10 вопросов
    input: { maxAnswers: 2000, weight: 0.8 },   // input более ценен: достигает 100% быстрее
  },
  words: {
    quiz: { maxAnswers: 5000, weight: 1.0 },    // ~500 викторин
    input: { maxAnswers: 3000, weight: 0.85 },   // input более ценен
  },
  syllables: {
    quiz: { maxAnswers: 4000, weight: 1.0 },   // ~400 викторин
    input: { maxAnswers: 2500, weight: 0.82 },  // input более ценен
  },
};

/**
 * Рассчитывает прогресс изучения для конкретного модуля
 * ИСПРАВЛЕНО: weight применяется к порогу, а не к прогрессу
 * ИСПРАВЛЕНО: bonuses - это фиксированные проценты, добавляемые к базовому прогрессу
 */
function calculateModuleProgress(
  moduleType: "hangul" | "words" | "syllables",
  sessionType: "quiz" | "input",
  correctAnswers: number,
  totalAnswers: number
): number {
  const config = MODULE_PROGRESS_CONFIG[moduleType][sessionType];
  
  // Применяем weight к maxAnswers (уменьшаем порог для input)
  const effectiveMaxAnswers = config.maxAnswers * config.weight;
  
  // Базовый прогресс по количеству правильных ответов
  const baseProgress = Math.min(100, (correctAnswers / effectiveMaxAnswers) * 100);
  
  // Небольшой бонус за активность (любое количество ответов)
  const completionBonus = totalAnswers > 0 ? 1 : 0;
  
  // Бонус за идеальное прохождение (все ответы правильные)
  const perfectBonus = correctAnswers === totalAnswers && totalAnswers > 0 ? 2 : 0;
  
  // Итоговый прогресс: базовый + бонусы, но не более 100%
  const finalProgress = Math.min(100, baseProgress + completionBonus + perfectBonus);
  
  return Math.round(finalProgress);
}

/**
 * Обновляет статистику модуля и рассчитывает прогресс
 */
export function updateModuleStatsWithProgress(
  currentStats: ModuleStats,
  moduleType: "hangul" | "words" | "syllables",
  sessionType: "quiz" | "input",
  correctAnswers: number,
  totalQuestions: number,
  isCompleted: boolean,
  isPerfect: boolean
): {
  stats: ModuleStats;
  progress: number;
} {
  // Обновляем базовую статистику
  const updatedStats = { ...currentStats };
  
  if (sessionType === "quiz") {
    updatedStats.quizStarts += 1;
    if (isCompleted) updatedStats.quizCompleted += 1;
    if (isPerfect) updatedStats.quizPerfect += 1;
    updatedStats.quizCorrectAnswers += correctAnswers;
    updatedStats.quizTotalAnswers += totalQuestions;
  } else {
    updatedStats.inputStarts += 1;
    if (isCompleted) updatedStats.inputCompleted += 1;
    if (isPerfect) updatedStats.inputPerfect += 1;
    updatedStats.inputCorrectAnswers += correctAnswers;
    updatedStats.inputTotalAnswers += totalQuestions;
  }
  
  // Рассчитываем прогресс для модуля
  const totalCorrect = updatedStats.quizCorrectAnswers + updatedStats.inputCorrectAnswers;
  const progress = calculateModuleProgress(
    moduleType,
    sessionType,
    totalCorrect,
    updatedStats.quizTotalAnswers + updatedStats.inputTotalAnswers
  );
  
  return {
    stats: updatedStats,
    progress,
  };
}

/**
 * Получает текущий прогресс модуля из прогресса пользователя
 * ИСПРАВЛЕНО: Использует единый порог 10,000 правильных ответов для 100% прогресса
 * Это соответствует отображению "X / 10,000 правильных ответов" на странице прогресса
 * Возвращает число с десятичными знаками (не округляет)
 */
export function getCurrentModuleProgress(
  userProgress: UserProgress | undefined,
  moduleType: "hangul" | "words" | "syllables"
): number {
  const statsKey = `${moduleType}Stats` as const;
  const stats = userProgress?.[statsKey];
  
  if (!stats) return 0;
  
  const totalCorrect = stats.quizCorrectAnswers + stats.inputCorrectAnswers;
  
  if (totalCorrect === 0) return 0;
  
  // Используем единый порог 10,000 правильных ответов для 100% прогресса
  // Это соответствует отображению на странице прогресса
  const progress = Math.min(100, (totalCorrect / 10000) * 100);
  
  return progress;
}

/**
 * Форматирует процент прогресса для отображения
 * Показывает минимум 1 знак после запятой для малых значений (< 1%)
 * Для больших значений округляет до целого
 */
export function formatProgressPercent(progress: number): string {
  if (progress === 0) return "0%";
  if (progress < 1) {
    // Для малых значений показываем минимум 1 знак после запятой
    return progress.toFixed(1) + "%";
  }
  // Для больших значений округляем до целого
  return Math.round(progress) + "%";
}