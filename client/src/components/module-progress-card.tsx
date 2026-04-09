import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Keyboard, Target, Play } from "./ui/icons";
import type { ModuleStats } from "@shared/schema";
import { useI18n } from "@/i18n";
import { getCurrentModuleProgress, formatProgressPercent } from "@/lib/progress-calculator";

interface ModuleProgressCardProps {
  title: string;
  moduleStats?: ModuleStats;
  className?: string;
  moduleType: "hangul" | "words" | "syllables";
  userProgress: any;
}

export default function ModuleProgressCard({
  title,
  moduleStats,
  className = "",
  moduleType,
  userProgress,
}: ModuleProgressCardProps) {
  const { t } = useI18n();
  // Если статистика не загружена, показываем нули
  const stats = moduleStats || {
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

  // Расчет процентов корректности
  const quizCorrectness = stats.quizTotalAnswers > 0 
    ? Math.round((stats.quizCorrectAnswers / stats.quizTotalAnswers) * 100)
    : 0;
    
  const inputCorrectness = stats.inputTotalAnswers > 0
    ? Math.round((stats.inputCorrectAnswers / stats.inputTotalAnswers) * 100)
    : 0;

  // Расчет прогресса изучения (100% = 10000 корректных ответов)
  const totalCorrectAnswers = stats.quizCorrectAnswers + stats.inputCorrectAnswers;
  // Расчет прогресса изучения с использованием централизованной системы
  const studyProgress = moduleType ? 
    getCurrentModuleProgress(userProgress, moduleType) : 
    Math.min(100, Math.round(((stats.quizCorrectAnswers + stats.inputCorrectAnswers) / 10000) * 100));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Прогресс изучения */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground font-medium">
              {t("progressPage.moduleProgress.studyProgress")}
            </span>
            <span className="font-bold text-foreground">
              {formatProgressPercent(studyProgress)}
            </span>
          </div>
          <Progress value={studyProgress} className="h-3" />
          <div className="text-xs text-muted-foreground mt-1">
            {totalCorrectAnswers.toLocaleString()} / 10,000 {t("progressPage.moduleProgress.correctAnswers")}
          </div>
        </div>

        {/* Викторины */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CheckCircle className="w-4 h-4 text-success" />
            {t("progressPage.moduleProgress.quizzes")}
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2">
                <Play className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.starts")}:</span>
                <span className="font-medium">{stats.quizStarts}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-success" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.completed")}:</span>
                <span className="font-medium">{stats.quizCompleted}</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-warning" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.perfect")}:</span>
                <span className="font-medium">{stats.quizPerfect}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-info" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.accuracy")}:</span>
                <span className="font-medium">{quizCorrectness}%</span>
              </div>
            </div>
        </div>

        {/* Ввод */}
        <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Keyboard className="w-4 h-4 text-info" />
              {t("progressPage.moduleProgress.input")}
            </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2">
                <Play className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.starts")}:</span>
                <span className="font-medium">{stats.inputStarts}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-success" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.completed")}:</span>
                <span className="font-medium">{stats.inputCompleted}</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-warning" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.perfect")}:</span>
                <span className="font-medium">{stats.inputPerfect}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3 h-3 text-info" />
                <span className="text-muted-foreground">{t("progressPage.moduleProgress.accuracy")}:</span>
                <span className="font-medium">{inputCorrectness}%</span>
              </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
