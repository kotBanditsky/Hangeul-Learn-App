import React, { useEffect, useState } from 'react';
import { Achievement, getRarityColor, getRarityBgColor } from '../lib/achievements';
import { useI18n } from '../i18n';

interface AchievementNotificationProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
  achievement,
  onClose,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (achievement) {
      setIsVisible(true);
      // Автоматически скрыть уведомление через 5 секунд
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Дать время для анимации
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div
      className={`fixed top-4 right-4 z-[110] transform transition-all duration-300 ease-in-out ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
      }`}
    >
      <div className={`
        max-w-sm rounded-lg shadow-lg border-2 p-4 
        ${getRarityBgColor(achievement.rarity)}
        ${achievement.rarity === 'legendary' ? 'border-yellow-400 dark:border-yellow-500' : 
          achievement.rarity === 'epic' ? 'border-purple-400 dark:border-purple-500' :
          achievement.rarity === 'rare' ? 'border-blue-400 dark:border-blue-500' : 'border-gray-300 dark:border-gray-600'}
        ${achievement.rarity === 'legendary' ? 'animate-pulse' : ''}
      `}>
        {/* Заголовок */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{achievement.icon}</span>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200">{t('achievements.notification.title')}</h3>
              <p className={`text-xs font-medium ${getRarityColor(achievement.rarity)}`}>
                {t(`achievements.rarity.${achievement.rarity}`)}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Информация о достижении */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-800 dark:text-gray-200 text-lg">{t(`achievements.list.${achievement.id}.title`)}</h4>
          <p className="text-gray-600 dark:text-gray-300 text-sm">{t(`achievements.list.${achievement.id}.description`)}</p>
          
          {/* Очки */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
            <span className="text-sm text-gray-600 dark:text-gray-300">{t('achievements.points')}:</span>
            <span className={`font-bold ${getRarityColor(achievement.rarity)}`}>
              +{achievement.points}
            </span>
          </div>
        </div>

        {/* Анимация для легендарных достижений */}
        {achievement.rarity === 'legendary' && (
          <div className="absolute inset-0 rounded-lg pointer-events-none">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-200 via-transparent to-yellow-200 dark:from-yellow-400/20 dark:via-transparent dark:to-yellow-400/20 opacity-30 animate-pulse"></div>
          </div>
        )}
      </div>
    </div>
  );
};