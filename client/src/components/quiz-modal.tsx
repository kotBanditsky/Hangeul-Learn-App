import { useState, useEffect, useCallback } from "react";
import { useSettings } from "@/components/settings-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Progress } from "@/components/ui/progress";
import { X, Play } from "./ui/icons";
import { updateModuleStatsWithProgress } from "@/lib/progress-calculator";
import { useToast } from "@/hooks/use-toast";
import { useAchievements, checkAchievements } from "@/hooks/use-achievements";
import { AchievementNotification } from "./achievement-notification";
import { useProgress } from "@/hooks/use-progress";
import type { HangulCharacter, KoreanWord, ModuleStats } from "@shared/schema";
import type { Achievement } from "@/lib/achievements";
import { useI18n } from "@/i18n";
import { getPronunciationHint } from "@/lib/pronunciation-hints";

interface SyllableItem { id: string; block: string; roman: string; romanRu?: string; romanEn?: string; }

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "hangul" | "words" | "syllables";
  data: (HangulCharacter | KoreanWord | SyllableItem)[];
}

interface QuizQuestion {
  item: HangulCharacter | KoreanWord | SyllableItem;
  options: string[];
  correctAnswer: string;
}

export default function QuizModal({
  isOpen,
  onClose,
  type,
  data,
}: QuizModalProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const { learningMode, transcriptionPolicy, showPronunciationHints } =
    useSettings();
  const { toast } = useToast();
  const { t, locale } = useI18n();
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const { progress: currentProgress, updateProgress, addSession } = useProgress();

  // Состояние для достижений
  const [currentAchievement, setCurrentAchievement] =
    useState<Achievement | null>(null);

  // Хук для управления достижениями
  const { showNextAchievement } = useAchievements({
    unlockedAchievements: currentProgress?.unlockedAchievements || [],
    achievementPoints: currentProgress?.achievementPoints || 0,
    onAchievementUnlocked: setCurrentAchievement,
  });

  const saveSession = async (sessionData: { type: string; score: number; totalQuestions: number; correctAnswers: number; duration: number }) => {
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

  interface ProgressData {
    totalScore?: number;
    correctAnswers?: number;
    incorrectAnswers?: number;
    hangulLearned?: number;
    wordsLearned?: number;
    syllablesLearned?: number;
    unlockedAchievements?: string[];
    achievementPoints?: number;
    hangulStats?: any;
    syllablesStats?: any;
    wordsStats?: any;
  }

  const saveProgressData = async (progressData: ProgressData) => {
    try {
      updateProgress(progressData);
    } catch (error) {
      console.error("Progress save error:", error);
    }
  };

  useEffect(() => {
    if (isOpen && data.length > 0 && !showResult) {
      generateQuestions();
      setCurrentQuestion(0);
      setScore(0);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsAnswered(false);
    }
  }, [isOpen, data, type, showResult]);

  const generateQuestions = () => {
    const shuffled = [...data].sort(() => Math.random() - 0.5);
    const questionsData = shuffled.slice(0, 10).map((item) => {
      let correctAnswer: string;
      let allAnswers: string[];

      if (type === "hangul") {
        const hangulItem = item as HangulCharacter;
        // Locale-aware transcription (fallback to Russian if English missing)
        const baseAnswer =
          locale === "en"
            ? hangulItem.transcriptionEn || hangulItem.transcription
            : hangulItem.transcription;
        correctAnswer = baseAnswer;
        const pool = (data as HangulCharacter[]).filter((d) => {
          const ans =
            locale === "en"
              ? d.transcriptionEn || d.transcription
              : d.transcription;
          return ans !== correctAnswer;
        }) as HangulCharacter[];
        const unique = Array.from(
          new Set(
            pool.map((d) =>
              locale === "en"
                ? d.transcriptionEn || d.transcription
                : d.transcription
            )
          )
        ).sort(() => Math.random() - 0.5);
        const wrongAnswers: string[] = unique.slice(0, 3);
        while (wrongAnswers.length < 3 && pool.length > 0) {
          const candItem = pool[Math.floor(Math.random() * pool.length)];
          const extra =
            locale === "en"
              ? candItem.transcriptionEn || candItem.transcription
              : candItem.transcription;
          if (!wrongAnswers.includes(extra) && extra !== correctAnswer) {
            wrongAnswers.push(extra);
          }
        }
        allAnswers = [correctAnswer, ...wrongAnswers].slice(0, 4);
      } else if (type === "words") {
        const wordItem = item as KoreanWord;
        // Locale-aware word translation (english when locale=en, fallback russian)
        const baseAnswer =
          locale === "en"
            ? wordItem.english || wordItem.russian
            : wordItem.russian;
        correctAnswer = baseAnswer;
        const pool = (data as KoreanWord[]).filter((d) => {
          const ans = locale === "en" ? d.english || d.russian : d.russian;
          return ans !== correctAnswer;
        }) as KoreanWord[];
        const unique = Array.from(
          new Set(
            pool.map((d) =>
              locale === "en" ? d.english || d.russian : d.russian
            )
          )
        ).sort(() => Math.random() - 0.5);
        const wrongAnswers: string[] = unique.slice(0, 3);
        while (wrongAnswers.length < 3 && pool.length > 0) {
          const candItem = pool[Math.floor(Math.random() * pool.length)];
          const extra =
            locale === "en"
              ? candItem.english || candItem.russian
              : candItem.russian;
          if (!wrongAnswers.includes(extra) && extra !== correctAnswer) {
            wrongAnswers.push(extra);
          }
        }
        allAnswers = [correctAnswer, ...wrongAnswers].slice(0, 4);
      } else {
        // Слоги: используем romanRu для русской локали, romanEn для английской
        const syl = item as SyllableItem & { romanRu?: string; romanEn?: string };
        const displayRoman =
          locale === "ru" ? (syl.romanRu || syl.roman) : (syl.romanEn || syl.roman);
        correctAnswer = displayRoman;
        const pool = (data as (SyllableItem & { romanRu?: string; romanEn?: string })[]).filter(
          (d) => d.block !== syl.block
        );
        let wrongRaw = pool
          .map((d) => locale === "ru" ? (d.romanRu || d.roman) : (d.romanEn || d.roman))
          .filter((r, idx, arr) => arr.indexOf(r) === idx)
          .filter((r) => r !== correctAnswer)
          .sort(() => Math.random() - 0.5)
          .slice(0, 5); // take a few extra in case of later filtering
        // Ensure at least 3 wrong options; fallback to original latin variants if transliteration caused collisions
        if (wrongRaw.length < 3) {
          const latinFallbacks = pool
            .map((d) => d.romanEn || d.roman)
            .filter((r, idx, arr) => arr.indexOf(r) === idx && r !== (syl.romanEn || syl.roman));
          for (const lf of latinFallbacks) {
            if (wrongRaw.length >= 3) break;
            if (!wrongRaw.includes(lf) && lf !== correctAnswer)
              wrongRaw.push(lf);
          }
        }
        const wrongAnswers = wrongRaw.slice(0, 3);
        allAnswers = [correctAnswer, ...wrongAnswers].slice(0, 4);
      }

      return {
        item,
        options: allAnswers.sort(() => Math.random() - 0.5),
        correctAnswer,
      };
    });

    setQuestions(questionsData);
  };

  const handleAnswerSelect = (answer: string) => {
    console.log(
      "🎯 QUIZ ANSWER: handleAnswerSelect called with answer:",
      answer
    );
    console.log("🎯 QUIZ ANSWER: isAnswered before:", isAnswered);

    if (isAnswered) {
      console.log("🎯 QUIZ ANSWER: Already answered, returning early");
      return;
    }

    setSelectedAnswer(answer);
    setIsAnswered(true);

    const isCorrect = answer === questions[currentQuestion].correctAnswer;
    console.log(
      "🎯 QUIZ ANSWER: Correct answer:",
      questions[currentQuestion].correctAnswer
    );
    console.log("🎯 QUIZ ANSWER: Is correct:", isCorrect);

    if (isCorrect) {
      setScore((prev) => prev + 1);
      console.log("🎯 QUIZ ANSWER: Score incremented");
    }

    console.log(
      "🎯 QUIZ ANSWER: isAnswered set to true, Next button should appear"
    );
  };

  const handleNextQuestion = () => {
    console.log("🎯 QUIZ NAV: handleNextQuestion called");
    console.log("🎯 QUIZ NAV: Current question:", currentQuestion);
    console.log("🎯 QUIZ NAV: Total questions:", questions.length);
    console.log(
      "🎯 QUIZ NAV: Is last question:",
      currentQuestion + 1 >= questions.length
    );

    if (currentQuestion + 1 < questions.length) {
      console.log("🎯 QUIZ NAV: Moving to next question");
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      console.log("🎯 QUIZ NAV: Finishing quiz - calling finishQuiz()");
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    console.log("🎯 QUIZ FINISH: Starting quiz finish process...");
    console.log("🎯 QUIZ FINISH: Current score:", score);
    console.log("🎯 QUIZ FINISH: Total questions:", questions.length);
    console.log("🎯 QUIZ FINISH: Quiz type:", type);
    setShowResult(true);

    // Save session
    try {
      console.log("🎯 QUIZ FINISH: Attempting to save session...");
      const sessionType =
        type === "hangul"
          ? "hangul_quiz"
          : type === "words"
          ? "words_quiz"
          : "syllables_quiz";
      await saveSession({
        type: sessionType,
        score: score,
        totalQuestions: questions.length,
        correctAnswers: score,
        duration: 0, // Could track actual time
      });

      console.log("Session saved successfully, now saving progress...");

      // Update progress - use the loaded progress data
      console.log("🎯 QUIZ FINISH: Current progress:", currentProgress);
      let progressData = currentProgress;
      if (!progressData) {
        console.log("🎯 QUIZ FINISH: Progress not loaded, using empty progress as fallback");
        progressData = {} as any; // Используем пустой объект как fallback
      }

      // Определяем, завершена ли викторина и идеальна ли она
      const isCompleted = true; // finishQuiz вызывается только когда викторина завершена
      const isPerfect = score === questions.length;

      // Обновляем детальную статистику модуля с использованием централизованной системы
      const currentStats = progressData?.[`${type}Stats`] || {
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

      const { stats: updatedStats } =
        updateModuleStatsWithProgress(
          currentStats,
          type,
          "quiz",
          score,
          questions.length,
          isCompleted,
          isPerfect
        );

      const moduleStatsUpdate = {
        [`${type}Stats`]: updatedStats,
      };

      const progressUpdate: ProgressData = {
        totalScore: (progressData?.totalScore || 0) + score * 10, // 10 points per correct answer
        correctAnswers: (progressData?.correctAnswers || 0) + score,
        incorrectAnswers:
          (progressData?.incorrectAnswers || 0) + (questions.length - score),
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
      } else if (type === "syllables") {
        // Slower progress: add 0.2 per correct answer instead of 1
        progressUpdate.syllablesLearned =
          (currentProgress?.syllablesLearned || 0) + score * 0.2;
      }

      // Проверяем достижения с обновленными данными
      const updatedProgress = { ...currentProgress, ...progressUpdate };

      // Используем checkAchievements напрямую с текущим списком разблокированных достижений
      const currentUnlockedAchievements =
        currentProgress?.unlockedAchievements || [];
      const newAchievements = checkAchievements(
        {
          hangulStats: updatedProgress.hangulStats || {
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
          },
          syllablesStats: updatedProgress.syllablesStats || {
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
          },
          wordsStats: updatedProgress.wordsStats || {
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
          },
          totalScore: updatedProgress.totalScore || 0,
          correctAnswers: updatedProgress.correctAnswers || 0,
          incorrectAnswers: updatedProgress.incorrectAnswers || 0,
        },
        currentUnlockedAchievements
      );

      // Добавляем данные о достижениях к обновлению прогресса
      if (newAchievements.length > 0) {
        const newAchievementIds = newAchievements.map((a) => a.id);
        const newPoints = newAchievements.reduce((sum, a) => sum + a.points, 0);

        progressUpdate.unlockedAchievements = [
          ...currentUnlockedAchievements,
          ...newAchievementIds,
        ];
        progressUpdate.achievementPoints =
          (currentProgress?.achievementPoints || 0) + newPoints;
      }

      console.log("🎯 QUIZ FINISH: Progress update payload:", progressUpdate);
      console.log("🎯 QUIZ FINISH: Attempting to save progress...");

      await saveProgressData(progressUpdate);

      console.log("🎯 QUIZ FINISH: Progress saved successfully!");

      // Показываем уведомления о новых достижениях
      if (newAchievements.length > 0) {
        showNextAchievement();
      }

      toast({
        title: t("quizModal.toastTitle"),
        description: t("quizModal.toastDesc", {
          score,
          total: questions.length,
        }),
      });
    } catch (error) {
      console.error("🎯 QUIZ FINISH: Error in finishQuiz:", error);
      console.error("🎯 QUIZ FINISH: Error details:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        name: error instanceof Error ? error.name : typeof error,
      });
      toast({
        title: t("quizModal.toastErrorTitle"),
        description: t("quizModal.toastErrorDesc"),
        variant: "destructive",
      });
    }
  };

  const resetQuiz = () => {
    generateQuestions();
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsAnswered(false);
  };

  const resetState = useCallback(() => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsAnswered(false);
  }, []);

  const handleForceClose = useCallback(() => {
    onClose();
    setTimeout(() => {
      resetState();
      setShowExitConfirm(false);
    }, 300);
  }, [onClose, resetState]);

  // Attempt to close (UI intent); if quiz not finished show confirm
  const attemptClose = useCallback(() => {
    if (!showResult) {
      setShowExitConfirm(true);
    } else {
      handleForceClose();
    }
  }, [showResult, handleForceClose]);

  // Prevent accidental closing with ESC key while in quiz (until confirmation)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!showResult) {
          setShowExitConfirm(true);
        } else {
          // allow direct close after results
          handleForceClose();
        }
      }
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKey, { capture: true });
  }, [isOpen, showResult, handleForceClose]);

  if (questions.length === 0) {
    return null;
  }

  const currentQuestionData = questions[currentQuestion];
  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;

  const getKoreanText = (item: HangulCharacter | KoreanWord | SyllableItem): string => {
    if (type === "hangul") return (item as HangulCharacter).character;
    if (type === "words") return (item as KoreanWord).korean;
    return (item as SyllableItem).block;
  };

  return (
    <Dialog
      open={isOpen} /* removed onOpenChange to block outside click close */
    >
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-start justify-between gap-2 sm:items-center">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-base sm:text-lg leading-tight">
                {t("quizModal.title")} ·{" "}
                {t(
                  type === "hangul"
                    ? "quizModal.type.hangul"
                    : type === "words"
                    ? "quizModal.type.words"
                    : "quizModal.type.syllables"
                )}
              </DialogTitle>
              {!showResult && (
                <p className="text-sm text-muted-foreground mt-1">
                  {t("quizModal.progress", {
                    n: currentQuestion + 1,
                    total: questions.length,
                  })}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={attemptClose}
              data-testid="button-close-quiz"
              className="flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {!showResult ? (
          <>
            {/* Progress Bar */}
            <div className="mb-8">
              <Progress value={progressPercentage} className="h-2" />
            </div>

            {/* Question */}
            <div className="text-center mb-8">
              <div
                className="korean-text text-6xl font-bold text-foreground mb-2"
                data-testid="text-quiz-question"
              >
                {getKoreanText(currentQuestionData.item)}
              </div>
              {type === "words" && (
                <div className="mb-3 flex justify-center">
                  <div
                    className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 backdrop-blur-sm px-4 py-1.5 shadow-sm"
                    data-testid="text-quiz-word-transcription"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                      {t("quizModal.transcription")}
                    </span>
                    <span className="font-semibold text-base tracking-wide text-foreground">
                      {(() => {
                        const w = currentQuestionData.item as KoreanWord;
                        return locale === "en"
                          ? w.transcriptionEn || w.transcription
                          : w.transcription;
                      })()}
                    </span>
                  </div>
                </div>
              )}
              <p className="text-lg text-muted-foreground">
                {t(
                  type === "hangul"
                    ? "quizModal.question.hangul"
                    : type === "words"
                    ? "quizModal.question.words"
                    : "quizModal.question.syllables"
                )}
              </p>
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
              {currentQuestionData.options.map((option, index) => {
                const hint = showPronunciationHints
                  ? getPronunciationHint(option, locale)
                  : null;
                const hintLines = hint
                  ? hint
                      .split(/;\s*/)
                      .map((line, idx, arr) => {
                        const trimmed = line.trim();
                        if (!trimmed) return null;
                        return idx < arr.length - 1 ? `${trimmed};` : trimmed;
                      })
                      .filter((line): line is string => Boolean(line))
                  : null;

                let buttonClass =
                  "quiz-option bg-muted hover:bg-primary/10 hover:border-primary/20 border border-border rounded-xl px-2 sm:px-3 py-2 sm:py-3 transition-all w-full h-auto min-h-[3rem] sm:min-h-[3.5rem] flex flex-col items-center justify-center text-center";

                if (hintLines?.length) {
                  buttonClass += " has-hint";
                }

                if (isAnswered) {
                  if (option === currentQuestionData.correctAnswer) {
                    // Правильный ответ всегда зелёный
                    buttonClass += " correct";
                  } else if (option === selectedAnswer) {
                    // Выбранный неправильный ответ - красный
                    buttonClass += " incorrect";
                  }
                }

                return (
                  <Button
                    key={index}
                    variant="ghost"
                    className={buttonClass}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={isAnswered}
                    data-testid={`button-quiz-option-${index}`}
                  >
                    <div className="flex w-full flex-col items-center gap-1 text-center">
                      <span className="text-sm sm:text-base font-medium text-foreground break-words leading-tight">
                        {option}
                      </span>
                      {hintLines?.length && (
                        <div className="flex flex-col items-center gap-0.5 text-xs text-muted-foreground leading-snug break-words max-w-full">
                          {hintLines.map((line, lineIndex) => (
                            <span
                              key={`hint-${index}-${lineIndex}`}
                              className="break-words text-center max-w-full"
                            >
                              {line}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Button>
                );
              })}
            </div>

            {/* Панель транскрипции убрана — правильный ответ выделяется только цветом варианта */}

            {/* Quiz Stats and Next Button */}
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              {/* Stats on the left, stacked vertically */}
              <div className="flex flex-col items-start gap-1">
                <div>
                  {t("quizModal.correct")} {""}
                  <span
                    className="text-success font-medium"
                    data-testid="text-quiz-correct"
                  >
                    {score}
                  </span>
                </div>
                <div>
                  {t("quizModal.incorrect")} {""}
                  <span
                    className="text-destructive font-medium"
                    data-testid="text-quiz-incorrect"
                  >
                    {isAnswered
                      ? (currentQuestion + 1) - score
                      : Math.max(0, currentQuestion - score)}
                  </span>
                </div>
              </div>

              {/* Next Button on the right, wider */}
              <div>
                {isAnswered && (
                  <Button
                    onClick={handleNextQuestion}
                    className="px-8 py-2 text-sm min-w-[120px]"
                    data-testid="button-next-question"
                  >
                    {currentQuestion + 1 < questions.length
                      ? t("quizModal.nextQuestion")
                      : t("quizModal.finish")}
                  </Button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Results */
          <div className="text-center py-8">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-foreground mb-2">
                {t("quizModal.finished")}
              </h3>
              <div
                className="text-4xl font-bold text-primary mb-2"
                data-testid="text-final-score"
              >
                {score}/{questions.length}
              </div>
              <p className="text-muted-foreground">
                {t("quizModal.accuracy")}{" "}
                {Math.round((score / questions.length) * 100)}%
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={resetQuiz}
                className="w-full"
                data-testid="button-restart-quiz"
              >
                <Play className="w-4 h-4 mr-2" />
                {t("quizModal.restart")}
              </Button>
              <Button
                onClick={attemptClose}
                variant="outline"
                className="w-full"
                data-testid="button-finish-quiz"
              >
                {t("quizModal.finish")}
              </Button>
            </div>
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