import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { romanToRu } from "../lib/romanization";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Lightbulb, SkipForward, Check } from "./ui/icons";
import { updateModuleStatsWithProgress } from "@/lib/progress-calculator";
import { useToast } from "@/hooks/use-toast";
import { useAchievements, checkAchievements } from "@/hooks/use-achievements";
import { AchievementNotification } from "./achievement-notification";
import { useProgress } from "@/hooks/use-progress";
import { categories } from "@/data/categories";
import type { HangulCharacter, KoreanWord, ModuleStats } from "@shared/schema";
import type { Achievement } from "@/lib/achievements";
import { useI18n } from "@/i18n";

interface SyllableItem { id: string; block: string; roman: string; romanRu?: string; romanEn?: string; }

interface InputModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "hangul" | "words" | "syllables";
  data: (HangulCharacter | KoreanWord | SyllableItem)[];
}

export default function InputModal({
  isOpen,
  onClose,
  type,
  data,
}: InputModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(
    null
  );
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [shuffledData, setShuffledData] = useState<
    (HangulCharacter | KoreanWord | SyllableItem)[]
  >([]);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null);

  const { toast } = useToast();
  const { t, locale } = useI18n();
  const { progress: currentProgress, updateProgress, addSession } = useProgress();

  const resolveCategoryName = (slug: string, locale: string): string => {
    const cat = categories.find(c => c.slug === slug);
    if (!cat) return slug;
    return locale === "ru" ? cat.nameRu : cat.nameEn;
  };

  // Хук для работы с достижениями
  const { 
    showNextAchievement 
  } = useAchievements({
    unlockedAchievements: currentProgress?.unlockedAchievements || [],
    achievementPoints: currentProgress?.achievementPoints || 0,
    onAchievementUnlocked: setCurrentAchievement
  });

  const saveSession = async (sessionData: any) => {
    try {
      await addSession({
        userId: "local-user",
        type: sessionData.type,
        score: sessionData.score,
        totalQuestions: sessionData.totalQuestions,
        correctAnswers: sessionData.correctAnswers,
        duration: sessionData.duration,
        createdAt: new Date(),
      });
    } catch (error) {
      console.error("Session save error:", error);
    }
  };

  const saveProgressData = async (progressData: any) => {
    try {
      updateProgress(progressData);
    } catch (error) {
      console.error("Progress save error:", error);
    }
  };

  useEffect(() => {
    if (isOpen && data.length > 0 && !isSessionFinished) {
      const shuffled = [...data].sort(() => Math.random() - 0.5);
      setShuffledData(shuffled.slice(0, 10));
      setCurrentIndex(0);
      setInputValue("");
      setShowHint(false);
      setFeedback(null);
      setScore(0);
      setTotalAnswered(0);
      setShowExitConfirm(false);
      setIsSessionFinished(false);
    }
  }, [isOpen, data, isSessionFinished]);

  const currentItem = shuffledData[currentIndex];
  const isLastItem = currentIndex === shuffledData.length - 1;

  const getCorrectAnswer = (
    item: HangulCharacter | KoreanWord | SyllableItem
  ): string => {
    if (type === "hangul") {
      const h = item as HangulCharacter;
      return locale === "en" ? (h.transcriptionEn || h.transcription) : h.transcription;
    }
    if (type === "words") {
      const w = item as KoreanWord;
      return locale === "en" ? (w as any).english || w.russian : w.russian;
    }
    // Для слогов: на русском используем romanRu, на английском - romanEn или roman
    const syl = item as SyllableItem & { romanRu?: string; romanEn?: string };
    if (locale === "ru") {
      return syl.romanRu || syl.roman;
    }
    return syl.romanEn || syl.roman;
  };

  const getQuestionText = (
    item: HangulCharacter | KoreanWord | SyllableItem
  ): string => {
    if (type === "hangul") return (item as HangulCharacter).character;
    if (type === "words") return (item as KoreanWord).korean;
    return (item as SyllableItem).block;
  };

  const getHintText = (
    item: HangulCharacter | KoreanWord | SyllableItem
  ): string => {
    if (type === "hangul") {
      const hangulItem = item as HangulCharacter;
      // Use existing nested keys: inputModal.hint.consonant / inputModal.hint.vowel
      return hangulItem.type === "consonant"
        ? t("inputModal.hint.consonant")
        : t("inputModal.hint.vowel");
    }
    if (type === "words") {
      const wordItem = item as KoreanWord;
      const slug =
        (wordItem as any).categorySlug || (wordItem as any).category || "-";
      const localizedCat = resolveCategoryName(
        slug,
        locale as any
      );
      return t("inputModal.hint.category", {
        category: localizedCat,
        transcription: (wordItem as any).transcription,
      });
    }
    const syl = item as SyllableItem & { romanRu?: string; romanEn?: string };
    // For Russian locale show Russian transliteration, for English keep original romanization.
    if (locale === "ru") {
      const ru = syl.romanRu || syl.roman;
      return t("inputModal.hint.syllableRu", { roman: ru });
    }
    return t("inputModal.hint.syllable", { roman: syl.romanEn || syl.roman });
  };

  const checkAnswer = () => {
    if (!currentItem || !inputValue.trim()) return;

    const correctAnswer = getCorrectAnswer(currentItem);
    const userAnswer = inputValue.trim().toLowerCase();
    const isCorrect =
      correctAnswer.toLowerCase().includes(userAnswer) ||
      userAnswer === correctAnswer.toLowerCase();

    setFeedback(isCorrect ? "correct" : "incorrect");
    setIsAnswered(true);
    setTotalAnswered((prev) => prev + 1);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const nextItem = () => {
    if (isLastItem) {
      finishSession();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setInputValue("");
      setShowHint(false);
      setFeedback(null);
      setIsAnswered(false);
    }
  };

  const skipItem = () => {
    setTotalAnswered((prev) => prev + 1);
    setIsAnswered(true);
    setFeedback("incorrect");
  };

  const finishSession = async () => {
    setIsSessionFinished(true);
    try {
      const sessionType =
        type === "hangul"
          ? "hangul_input"
          : type === "words"
          ? "words_input"
          : "syllables_input";
      await saveSession({
        type: sessionType,
        score: score,
        totalQuestions: shuffledData.length,
        correctAnswers: score,
        duration: 0,
      });
      
      // Определяем, идеален ли ввод (все ответы правильные)
      const isPerfect = score === totalAnswered;
      
      // Обновляем детальную статистику модуля с использованием централизованной системы
      const currentStats = currentProgress?.[`${type}Stats`] || {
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

      const { stats: updatedStats } = updateModuleStatsWithProgress(
        currentStats,
        type,
        "input",
        score,
        totalAnswered,
        true,
        isPerfect
      );

      const moduleStatsUpdate = {
        [`${type}Stats`]: updatedStats,
      };
      
      const progressUpdate: any = {
        totalScore: (currentProgress?.totalScore || 0) + score * 10,
        correctAnswers: (currentProgress?.correctAnswers || 0) + score,
        incorrectAnswers:
          (currentProgress?.incorrectAnswers || 0) + (totalAnswered - score),
        ...moduleStatsUpdate,
      };

      // Add learned items based on correct answers (сохраняем для обратной совместимости)
      if (type === "hangul") {
        // Slower progress: add 0.3 per correct answer instead of 1
        progressUpdate.hangulLearned =
          (currentProgress?.hangulLearned || 0) + score * 0.3;
      } else if (type === "words") {
        // Slower progress: add 0.25 per correct answer instead of 1
        progressUpdate.wordsLearned =
          (currentProgress?.wordsLearned || 0) + score * 0.25;
      } // no syllables counter yet

      // Проверяем достижения с обновленными данными
      const updatedProgress = { ...currentProgress, ...progressUpdate };
      
      // Используем checkAchievements напрямую с текущим списком разблокированных достижений
      const currentUnlockedAchievements = currentProgress?.unlockedAchievements || [];
      const newAchievements = checkAchievements({
        hangulStats: updatedProgress.hangulStats || { quizStarts: 0, quizCompleted: 0, quizPerfect: 0, quizCorrectAnswers: 0, quizTotalAnswers: 0, inputStarts: 0, inputCompleted: 0, inputPerfect: 0, inputCorrectAnswers: 0, inputTotalAnswers: 0 },
        syllablesStats: updatedProgress.syllablesStats || { quizStarts: 0, quizCompleted: 0, quizPerfect: 0, quizCorrectAnswers: 0, quizTotalAnswers: 0, inputStarts: 0, inputCompleted: 0, inputPerfect: 0, inputCorrectAnswers: 0, inputTotalAnswers: 0 },
        wordsStats: updatedProgress.wordsStats || { quizStarts: 0, quizCompleted: 0, quizPerfect: 0, quizCorrectAnswers: 0, quizTotalAnswers: 0, inputStarts: 0, inputCompleted: 0, inputPerfect: 0, inputCorrectAnswers: 0, inputTotalAnswers: 0 },
        totalScore: updatedProgress.totalScore,
        correctAnswers: updatedProgress.correctAnswers,
        incorrectAnswers: updatedProgress.incorrectAnswers
      }, currentUnlockedAchievements);

      // Добавляем данные о достижениях к обновлению прогресса
      if (newAchievements.length > 0) {
        const newAchievementIds = newAchievements.map(a => a.id);
        const newPoints = newAchievements.reduce((sum, a) => sum + a.points, 0);

        progressUpdate.unlockedAchievements = [
          ...currentUnlockedAchievements,
          ...newAchievementIds
        ];
        progressUpdate.achievementPoints = (currentProgress?.achievementPoints || 0) + newPoints;
      }

      console.log("🎯 INPUT FINISH: Progress update payload:", progressUpdate);
      console.log("🎯 INPUT FINISH: Attempting to save progress...");

      await saveProgressData(progressUpdate);

      console.log("🎯 INPUT FINISH: Progress saved successfully!");

      // Показываем уведомления о новых достижениях
      if (newAchievements.length > 0) {
        showNextAchievement();
      }

      toast({
        title: t("inputModal.toastTitle"),
        description: t("inputModal.toastDesc", { score, total: totalAnswered }),
      });

      handleClose();
    } catch (error) {
      console.error("🎯 INPUT FINISH: Error in finishInput:", error);
      console.error("🎯 INPUT FINISH: Error details:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        name: error instanceof Error ? error.name : typeof error
      });
      toast({
        title: t("inputModal.toastErrorTitle"),
        description: t("inputModal.toastErrorDesc"),
        variant: "destructive",
      });
    }
  };

  const resetState = useCallback(() => {
    setCurrentIndex(0);
    setInputValue("");
    setShowHint(false);
    setFeedback(null);
    setIsAnswered(false);
    setScore(0);
    setTotalAnswered(0);
    setShowExitConfirm(false);
    setIsSessionFinished(false);
  }, []);

  const handleForceClose = useCallback(() => {
    onClose();
    setTimeout(() => {
      resetState();
    }, 300);
  }, [onClose, resetState]);

  const attemptClose = useCallback(() => {
    if (!isSessionFinished) {
      setShowExitConfirm(true);
    } else {
      handleForceClose();
    }
  }, [isSessionFinished, handleForceClose]);

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setCurrentIndex(0);
      setInputValue("");
      setShowHint(false);
      setFeedback(null);
      setIsAnswered(false);
      setScore(0);
      setTotalAnswered(0);
    }, 300);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !feedback) {
      checkAnswer();
    }
  };

  if (!currentItem) {
    return null;
  }

  return (
    <Dialog open={isOpen} /* removed onOpenChange to block outside click close */>
      <DialogContent 
        className="max-w-2xl"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>
                {t("inputModal.title")} ·{" "}
                {t(
                  type === "hangul"
                    ? "inputModal.type.hangul"
                    : type === "words"
                    ? "inputModal.type.words"
                    : "inputModal.type.syllables"
                )}
              </DialogTitle>
              <p className="text-muted-foreground">
                {t(
                  type === "hangul"
                    ? "inputModal.prompt.hangul"
                    : type === "words"
                    ? "inputModal.prompt.words"
                    : "inputModal.prompt.syllables"
                )}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={attemptClose}
              data-testid="button-close-input"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Question */}
        <div className="text-center mb-8">
          <div
            className="korean-text text-5xl font-bold text-foreground mb-2"
            data-testid="text-input-question"
          >
            {getQuestionText(currentItem)}
          </div>
          <p className="text-lg text-muted-foreground">
            {t(
              type === "hangul"
                ? "inputModal.prompt.hangul"
                : type === "words"
                ? "inputModal.prompt.words"
                : "inputModal.prompt.syllables"
            )}
          </p>
        </div>

        {/* Input Field */}
        <div className="mb-6">
          <Input
            type="text"
            placeholder={t(
              type === "hangul"
                ? "inputModal.placeholder.hangul"
                : type === "words"
                ? "inputModal.placeholder.words"
                : "inputModal.placeholder.syllables"
            )}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className={`w-full text-lg text-center py-4 ${
              feedback === "correct"
                ? "border-success bg-success/10"
                : feedback === "incorrect"
                ? "border-destructive bg-destructive/10"
                : ""
            }`}
            disabled={feedback !== null}
            data-testid="input-answer"
          />
          {feedback && (
            <div
              className={`text-center mt-2 font-medium ${
                feedback === "correct" ? "text-success" : "text-destructive"
              }`}
              data-testid="text-answer-feedback"
            >
              {feedback === "correct"
                ? t("inputModal.correct")
                : t("inputModal.incorrect", {
                    answer: getCorrectAnswer(currentItem),
                  })}
            </div>
          )}
        </div>

        {/* Hint */}
        {showHint && (
          <div className="text-center mb-6 p-3 bg-muted rounded-lg">
            <p
              className="text-muted-foreground text-sm"
              data-testid="text-hint"
            >
              💡 {getHintText(currentItem)}
            </p>
          </div>
        )}

        {!showHint && !feedback && (
          <div className="text-center mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHint(true)}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-show-hint"
            >
              <Lightbulb className="w-4 h-4 mr-1" />
              {t("inputModal.hintButton")}
            </Button>
          </div>
        )}

        {/* Action Buttons */}
        {!feedback && (
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={skipItem}
              className="flex-1"
              data-testid="button-skip-word"
            >
              <SkipForward className="w-4 h-4 mr-2" />
              {t("inputModal.skip")}
            </Button>
            <Button
              onClick={checkAnswer}
              disabled={!inputValue.trim()}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-check-answer"
            >
              <Check className="w-4 h-4 mr-2" />
              {t("inputModal.check")}
            </Button>
          </div>
        )}

        {/* Input Stats and Next Button */}
        {isAnswered && (
          <div className="flex justify-between items-center text-sm text-muted-foreground mt-4">
            {/* Stats on the left, stacked vertically */}
            <div className="flex flex-col items-start gap-1">
              <div>
                {t("quizModal.correct")} {""}
                <span
                  className="text-success font-medium"
                  data-testid="text-input-correct"
                >
                  {score}
                </span>
              </div>
              <div>
                {t("quizModal.incorrect")} {""}
                <span
                  className="text-destructive font-medium"
                  data-testid="text-input-incorrect"
                >
                  {totalAnswered - score}
                </span>
              </div>
            </div>
            
            {/* Next Button on the right, wider */}
            <div>
              <Button
                onClick={nextItem}
                className="px-8 py-2 text-sm min-w-[120px]"
                data-testid="button-next-input"
              >
                {isLastItem
                  ? t("quizModal.finish")
                  : t("quizModal.nextQuestion")}
              </Button>
            </div>
          </div>
        )}

        {/* Progress with score */}
        {!isAnswered && (
          <div
            className="text-center text-sm text-muted-foreground mt-4"
            data-testid="text-input-progress"
          >
            {t("inputModal.progressWithScore", {
              n: currentIndex + 1,
              total: shuffledData.length,
              score,
            })}
          </div>
        )}
      </DialogContent>

      {/* Exit Confirmation Dialog */}
      <AlertDialog
        open={showExitConfirm}
        onOpenChange={(open) => !open && setShowExitConfirm(false)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("quizModal.confirmExitTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("quizModal.confirmExitDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowExitConfirm(false)}>
              {t("quizModal.confirmExitStay")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                handleForceClose();
              }}
            >
              {t("quizModal.confirmExitLeave")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Уведомление о достижении */}
      {currentAchievement && (
        <AchievementNotification
          achievement={currentAchievement}
          onClose={() => setCurrentAchievement(null)}
        />
      )}
    </Dialog>
  );
}
