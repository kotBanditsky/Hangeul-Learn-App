import { useState, useCallback } from 'react';
import { Achievement, checkAchievements } from '../lib/achievements';
import type { ModuleStats } from '@shared/schema';

// Экспортируем checkAchievements для прямого использования
export { checkAchievements };

interface UseAchievementsProps {
  unlockedAchievements: string[];
  achievementPoints: number;
  onAchievementUnlocked: (achievement: Achievement) => void;
}

export const useAchievements = ({
  unlockedAchievements,
  achievementPoints,
  onAchievementUnlocked
}: UseAchievementsProps) => {
  const [pendingAchievements, setPendingAchievements] = useState<Achievement[]>([]);

  /**
   * Проверить и выдать новые достижения
   */
  const checkAndGrantAchievements = useCallback((stats: {
    hangulStats: ModuleStats;
    syllablesStats: ModuleStats;
    wordsStats: ModuleStats;
    totalScore: number;
    correctAnswers: number;
    incorrectAnswers: number;
    currentStreak?: number;
  }) => {
    const newAchievements = checkAchievements(stats, unlockedAchievements);
    
    if (newAchievements.length > 0) {
      // Добавляем новые достижения в очередь
      setPendingAchievements(prev => [...prev, ...newAchievements]);
      
      // Показываем первое достижение
      if (newAchievements.length > 0) {
        onAchievementUnlocked(newAchievements[0]);
      }
      
      return newAchievements;
    }
    
    return [];
  }, [unlockedAchievements, onAchievementUnlocked]);

  /**
   * Показать следующее достижение из очереди
   */
  const showNextAchievement = useCallback(() => {
    setPendingAchievements(prev => {
      const remaining = prev.slice(1);
      if (remaining.length > 0) {
        onAchievementUnlocked(remaining[0]);
      }
      return remaining;
    });
  }, [onAchievementUnlocked]);

  /**
   * Очистить очередь достижений
   */
  const clearPendingAchievements = useCallback(() => {
    setPendingAchievements([]);
  }, []);

  /**
   * Получить обновления для прогресса пользователя с новыми достижениями
   */
  const getProgressUpdateWithAchievements = useCallback((
    newAchievements: Achievement[],
    currentProgress: any
  ) => {
    if (newAchievements.length === 0) return {};

    const newAchievementIds = newAchievements.map(a => a.id);
    const newPoints = newAchievements.reduce((sum, a) => sum + a.points, 0);

    return {
      unlockedAchievements: [
        ...(currentProgress.unlockedAchievements || []),
        ...newAchievementIds
      ],
      achievementPoints: (currentProgress.achievementPoints || 0) + newPoints
    };
  }, []);

  return {
    pendingAchievements,
    checkAndGrantAchievements,
    showNextAchievement,
    clearPendingAchievements,
    getProgressUpdateWithAchievements
  };
};