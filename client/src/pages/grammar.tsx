import { useState } from "react";
import Navigation from "@/components/layout/navigation";
import SentenceBuilderModal from "@/components/sentence-builder-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Lock, Check } from "@/components/ui/icons";
import { useI18n } from "@/i18n";
import { grammarUnits } from "@/data/grammar-lessons";
import type { GrammarLesson } from "@/data/grammar-lessons";

export default function GrammarPage() {
  const { t, locale } = useI18n();
  const [activeLesson, setActiveLesson] = useState<GrammarLesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("grammar_completed");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const handleOpenLesson = (lesson: GrammarLesson) => {
    setActiveLesson(lesson);
  };

  const handleCloseLesson = (perfect: boolean) => {
    if (perfect && activeLesson) {
      const updated = new Set(completedLessons);
      updated.add(activeLesson.id);
      setCompletedLessons(updated);
      try {
        localStorage.setItem(
          "grammar_completed",
          JSON.stringify([...updated])
        );
      } catch {}
    }
    setActiveLesson(null);
  };

  const isLessonUnlocked = (
    _lesson: GrammarLesson,
    unitIdx: number,
    lessonIdx: number
  ) => {
    if (unitIdx === 0 && lessonIdx === 0) return true;
    if (lessonIdx > 0) {
      const prevLesson = grammarUnits[unitIdx].lessons[lessonIdx - 1];
      return completedLessons.has(prevLesson.id);
    }
    const prevUnit = grammarUnits[unitIdx - 1];
    const lastLessonOfPrev = prevUnit.lessons[prevUnit.lessons.length - 1];
    return completedLessons.has(lastLessonOfPrev.id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Navigation />

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">{t("grammar.heading")}</h2>
        <p className="text-muted-foreground max-w-2xl text-sm">
          {t("grammar.description")}
        </p>
      </div>

      <div className="space-y-8">
        {grammarUnits.map((unit, unitIdx) => (
          <div key={unit.id}>
            <div className="mb-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  {unit.id}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">
                    {locale === "ru" ? unit.titleRu : unit.titleEn}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {locale === "ru"
                      ? unit.descriptionRu
                      : unit.descriptionEn}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 ml-11">
              {unit.lessons.map((lesson, lessonIdx) => {
                const unlocked = isLessonUnlocked(lesson, unitIdx, lessonIdx);
                const completed = completedLessons.has(lesson.id);

                return (
                  <Card
                    key={lesson.id}
                    className={`transition-all ${
                      unlocked
                        ? "cursor-pointer hover:bg-primary/5 hover:border-primary/20"
                        : "opacity-60"
                    } ${
                      completed
                        ? "border-green-500/40 bg-green-50/50 dark:bg-green-950/10"
                        : ""
                    }`}
                    onClick={() => unlocked && handleOpenLesson(lesson)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {completed ? (
                              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            ) : !unlocked ? (
                              <Lock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            ) : null}
                            <h4 className="font-medium text-sm truncate">
                              {locale === "ru"
                                ? lesson.titleRu
                                : lesson.titleEn}
                            </h4>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {locale === "ru"
                              ? lesson.descriptionRu
                              : lesson.descriptionEn}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {lesson.exercises.length} {t("grammar.exercises")}
                          </p>
                        </div>
                        {unlocked && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="ml-2 flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenLesson(lesson);
                            }}
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {activeLesson && (
        <SentenceBuilderModal
          isOpen={!!activeLesson}
          onClose={handleCloseLesson}
          lesson={activeLesson}
        />
      )}
    </div>
  );
}
