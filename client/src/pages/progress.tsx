import { useEffect, useMemo } from "react";
import Navigation from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Target,
  Clock,
  Keyboard,
  Flame,
  CheckCircle,
  TrophyIcon,
} from "../components/ui/icons";
import { useProgress } from "@/hooks/use-progress";
import { useI18n } from "@/i18n";
import ModuleProgressCard from "@/components/module-progress-card";
import { AchievementsSection } from "@/components/achievements-section";
import { grammarUnits, allGrammarLessons } from "@/data/grammar-lessons";
import { BookOpen, Check } from "@/components/ui/icons";

function GrammarProgressSection() {
  const { t, locale } = useI18n();
  const completedLessons = useMemo(() => {
    try {
      const saved = localStorage.getItem("grammar_completed");
      return saved ? new Set<string>(JSON.parse(saved)) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  }, []);

  const totalLessons = allGrammarLessons.length;
  const completedCount = completedLessons.size;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="mb-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {t("grammar.progressTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">
                {t("grammar.lessonsCompleted", { done: completedCount, total: totalLessons })}
              </span>
              <span className="font-bold">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-3" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {grammarUnits.map((unit) => {
              const unitCompleted = unit.lessons.filter((l) => completedLessons.has(l.id)).length;
              const unitTotal = unit.lessons.length;
              return (
                <div
                  key={unit.id}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-sm"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex-shrink-0">
                    {unit.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">
                      {locale === "ru" ? unit.titleRu : unit.titleEn}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {unitCompleted}/{unitTotal}
                      {unitCompleted === unitTotal && unitTotal > 0 && (
                        <Check className="w-3 h-3 inline ml-1 text-green-500" />
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProgressPage() {
  const { t, locale } = useI18n();
  const { progress, sessions, refreshSessions } = useProgress();

  // Load sessions when page mounts
  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);


  const accuracy =
    progress?.correctAnswers && progress?.incorrectAnswers
      ? Math.round(
          (progress.correctAnswers /
            (progress.correctAnswers + progress.incorrectAnswers)) *
            100
        )
      : 0;

  // Compute streak (days with at least one session), consecutive up to today
  const computedStreak = (() => {
    if (!sessions.length) return 0;
    // collect unique days (local date) where a session exists
    const daySet = new Set<string>();
    sessions.forEach((s) => {
      if (!s.createdAt) return;
      const d = new Date(s.createdAt);
      // normalize to date string (YYYY-MM-DD) local
      const key =
        d.getFullYear() +
        "-" +
        String(d.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(d.getDate()).padStart(2, "0");
      daySet.add(key);
    });
    if (!daySet.size) return 0;
    const today = new Date();
    let streak = 0;
    for (;;) {
      const key =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(today.getDate()).padStart(2, "0");
      if (daySet.has(key)) {
        streak++;
        // move back one day
        today.setDate(today.getDate() - 1);
        continue;
      }
      break;
    }
    return streak;
  })();

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "hangul_quiz":
      case "words_quiz":
      case "syllables_quiz":
        return <CheckCircle className="w-4 h-4 text-success" />;
      case "hangul_input":
      case "words_input":
      case "syllables_input":
        return <Keyboard className="w-4 h-4 text-primary" />;
      default:
        return <TrophyIcon className="w-4 h-4 text-accent" />;
    }
  };

  const getSessionDescription = (type: string) => {
    const key = `progressPage.session.${type}`;
    const translated = t(key);
    if (translated === key) return t("progressPage.session.default");
    return translated;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Navigation />

      <div className="flex items-center mb-8 gap-3">
        <h2 className="text-2xl font-bold text-foreground">
          {t("progressPage.heading")}
        </h2>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-lg">
                {t("progressPage.totalScore")}
              </CardTitle>
              <Trophy className="w-5 h-5 text-accent" />
            </div>
            <div
              className="text-3xl font-bold text-foreground"
              data-testid="text-total-score"
            >
              {((progress?.totalScore || 0) + (progress?.achievementPoints || 0)).toLocaleString()}
            </div>
            <div className="text-sm text-success">
              {t("progressPage.totalScoreDesc")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-lg">
                {t("progressPage.streak")}
              </CardTitle>
              <Flame className="w-5 h-5 text-destructive" />
            </div>
            <div
              className="text-3xl font-bold text-foreground"
              data-testid="text-streak-days"
            >
              {computedStreak}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("progressPage.streakDesc")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-lg">
                {t("progressPage.accuracy")}
              </CardTitle>
              <Target className="w-5 h-5 text-success" />
            </div>
            <div
              className="text-3xl font-bold text-foreground"
              data-testid="text-accuracy"
            >
              {accuracy}%
            </div>
            <div className="text-sm text-success">
              {t("progressPage.accuracyDesc")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-lg">
                {t("progressPage.sessions")}
              </CardTitle>
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div
              className="text-3xl font-bold text-foreground"
              data-testid="text-total-sessions"
            >
              {sessions.length}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("progressPage.sessionsDesc")}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Progress */}
      <div className="grid gap-6 mb-8 grid-cols-1 lg:grid-cols-3">
        {/* Syllables Progress */}
        <ModuleProgressCard
          title={t("progressPage.modules.syllables")}
          moduleStats={progress?.syllablesStats}
          moduleType="syllables"
          userProgress={progress}
        />
        
        {/* Words Progress */}
        <ModuleProgressCard
          title={t("progressPage.modules.words")}
          moduleStats={progress?.wordsStats}
          moduleType="words"
          userProgress={progress}
        />
        
        {/* Hangul Progress */}
        <ModuleProgressCard
          title={t("progressPage.modules.hangul")}
          moduleStats={progress?.hangulStats}
          moduleType="hangul"
          userProgress={progress}
        />
      </div>

      {/* Grammar Progress */}
      <GrammarProgressSection />

      {/* Achievements Section */}
      <div className="mb-8">
        <AchievementsSection 
          unlockedAchievements={progress?.unlockedAchievements || []}
          achievementPoints={progress?.achievementPoints || 0}
        />
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-8 mb-8 grid-cols-1 md:grid-cols-1">

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>{t("progressPage.recentActivity")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-80 overflow-y-auto space-y-3">
              {sessions.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <p>{t("progressPage.noSessions")}</p>
                  <p className="text-sm mt-2">
                    {t("progressPage.startLearning")}
                  </p>
                </div>
              ) : (
                sessions.map((session) => {
                  // Support both legacy (flat fields) and new meta structure
                  const meta: any = (session as any).meta || session;
                  const type: string | undefined = meta.type;
                  const score: number = meta.score ?? meta.correctAnswers ?? 0;
                  const total: number = meta.totalQuestions ?? 0;
                  const correct: number = meta.correctAnswers ?? score;
                  const pct =
                    total > 0 ? Math.round((correct / total) * 100) : 0;
                  const typeLabel = type
                    ? getSessionDescription(type as any)
                    : getSessionDescription((session as any).type as any);
                  const resultLabel =
                    total > 0 ? `${correct}/${total} (${pct}%)` : `${correct}`;
                  const dateStr = session.createdAt
                    ? new Date(session.createdAt).toLocaleDateString(
                        locale === "ru" ? "ru-RU" : "en-US",
                        {
                          day: "numeric",
                          month: "long",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )
                    : t("progressPage.fallbackRecent");
                  return (
                    <div
                      key={session.id}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                      data-testid={`activity-session-${session.id}`}
                    >
                      <div className="w-8 h-8 bg-success/10 rounded-full flex items-center justify-center flex-shrink-0">
                        {getSessionIcon(
                          (meta.type || (session as any).type) as any
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {typeLabel}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {t("progressPage.result")}: {resultLabel} • {dateStr}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
