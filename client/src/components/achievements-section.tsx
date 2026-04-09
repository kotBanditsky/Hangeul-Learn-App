import React, { useState } from 'react';
import { Achievement, ACHIEVEMENTS, getAchievementsByCategory, getRarityColor, getRarityBgColor, AchievementCategory } from '../lib/achievements';
import { useI18n } from '../i18n';

interface AchievementsSectionProps {
  unlockedAchievements: string[];
  achievementPoints: number;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  unlockedAchievements,
  achievementPoints
}) => {
  const { t } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory>('first_steps');
  const [showOnlyUnlocked, setShowOnlyUnlocked] = useState(false);

  const categoryAchievements = getAchievementsByCategory(selectedCategory);
  const filteredAchievements = showOnlyUnlocked 
    ? categoryAchievements.filter(achievement => unlockedAchievements.includes(achievement.id))
    : categoryAchievements;

  const totalAchievements = ACHIEVEMENTS.length;
  const unlockedCount = unlockedAchievements.length;
  const completionPercentage = Math.round((unlockedCount / totalAchievements) * 100);

  const AchievementCard: React.FC<{ achievement: Achievement; isUnlocked: boolean }> = ({ 
    achievement, 
    isUnlocked 
  }) => (
    <div className={`
      p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md bg-card
      ${isUnlocked 
        ? `${getRarityBgColor(achievement.rarity)} ${
            achievement.rarity === 'legendary' ? 'border-yellow-400' : 
            achievement.rarity === 'epic' ? 'border-purple-400' :
            achievement.rarity === 'rare' ? 'border-blue-400' : 'border-border'
          }`
        : 'bg-muted/50 border-border opacity-60'
      }
    `}>
      <div className="flex items-start space-x-3">
        <div className={`text-3xl ${isUnlocked ? '' : 'grayscale'}`}>
          {achievement.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className={`font-semibold ${isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
              {t(`achievements.list.${achievement.id}.title`)}
            </h4>
            <div className="flex items-center space-x-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                isUnlocked ? getRarityColor(achievement.rarity) : 'text-muted-foreground'
              } ${
                isUnlocked ? getRarityBgColor(achievement.rarity) : 'bg-muted'
              }`}>
                {t(`achievements.rarity.${achievement.rarity}`)}
              </span>
              <span className={`text-sm font-bold ${
                isUnlocked ? getRarityColor(achievement.rarity) : 'text-muted-foreground'
              }`}>
                +{achievement.points}
              </span>
            </div>
          </div>
          <p className={`text-sm ${isUnlocked ? 'text-muted-foreground' : 'text-muted-foreground/70'}`}>
            {t(`achievements.list.${achievement.id}.description`)}
          </p>
          {!isUnlocked && (
            <div className="mt-2">
              <div className="w-full bg-muted rounded-full h-1">
                <div className="bg-muted-foreground/50 h-1 rounded-full" style={{ width: '0%' }}></div>
              </div>
              <p className="text-xs text-muted-foreground/70 mt-1">{t('achievements.status.locked')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">{t('achievements.title')}</h2>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">{achievementPoints}</div>
          <div className="text-sm text-muted-foreground">{t('achievements.stats.pointsLabel')}</div>
        </div>
      </div>

      {/* Общая статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 text-center border">
          <div className="text-2xl font-bold text-blue-600">{unlockedCount}</div>
          <div className="text-sm text-muted-foreground">{t('achievements.stats.unlocked')}</div>
        </div>
        <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-4 text-center border">
          <div className="text-2xl font-bold text-green-600">{completionPercentage}%</div>
          <div className="text-sm text-muted-foreground">{t('achievements.stats.progress')}</div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4 text-center border">
          <div className="text-2xl font-bold text-purple-600">{totalAchievements}</div>
          <div className="text-sm text-muted-foreground">{t('achievements.stats.total')}</div>
        </div>
      </div>

      {/* Полоса прогресса */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>{t('achievements.stats.overallProgress')}</span>
          <span>{unlockedCount}/{totalAchievements}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Фильтры */}
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex flex-wrap gap-2">
          {(['first_steps', 'quiz_master', 'input_expert', 'perfectionist', 'marathon', 'specialist', 'milestone'] as AchievementCategory[]).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {t(`achievements.categories.${category}`)}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowOnlyUnlocked(!showOnlyUnlocked)}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            showOnlyUnlocked
              ? 'bg-green-500 text-white'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          {showOnlyUnlocked ? t('achievements.filters.showAll') : t('achievements.filters.showUnlockedOnly')}
        </button>
      </div>

      {/* Список достижений */}
      <div className="space-y-3">
        {filteredAchievements.length > 0 ? (
          filteredAchievements.map(achievement => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              isUnlocked={unlockedAchievements.includes(achievement.id)}
            />
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            {showOnlyUnlocked 
              ? t('achievements.messages.noUnlockedInCategory')
              : t('achievements.messages.noneInCategory')
            }
          </div>
        )}
      </div>
    </div>
  );
};