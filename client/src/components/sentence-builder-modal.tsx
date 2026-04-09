import { useState, useCallback, useMemo } from "react";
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
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { X, Check, ArrowRight, Lightbulb, Play } from "./ui/icons";
import { useI18n } from "@/i18n";
import type { SentenceExercise, GrammarLesson } from "@/data/grammar-lessons";

type Phase = "learn" | "quiz";

interface SentenceBuilderModalProps {
  isOpen: boolean;
  onClose: (perfect: boolean) => void;
  lesson: GrammarLesson;
}

export default function SentenceBuilderModal({
  isOpen,
  onClose,
  lesson,
}: SentenceBuilderModalProps) {
  const { t, locale } = useI18n();

  // Phase: learn first, then quiz
  const [phase, setPhase] = useState<Phase>("learn");

  // Learning phase state
  const [learnIdx, setLearnIdx] = useState(0);

  // Quiz phase state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedBricks, setSelectedBricks] = useState<string[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [finished, setFinished] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [showRule, setShowRule] = useState(false);

  const exercises = lesson.exercises;
  const exercise = exercises[currentIdx] as SentenceExercise | undefined;
  const total = exercises.length;
  const learnExercise = exercises[learnIdx] as SentenceExercise | undefined;

  const reset = useCallback(() => {
    setPhase("learn");
    setLearnIdx(0);
    setCurrentIdx(0);
    setSelectedBricks([]);
    setIsChecked(false);
    setIsCorrect(false);
    setScore(0);
    setShowExplanation(false);
    setFinished(false);
    setShowRule(false);
  }, []);

  const handleClose = () => {
    if ((phase === "quiz" && currentIdx > 0 && !finished) || phase === "learn") {
      setConfirmExit(true);
    } else {
      reset();
      onClose(false);
    }
  };

  const handleConfirmExit = () => {
    setConfirmExit(false);
    reset();
    onClose(false);
  };

  // --- Learning phase helpers ---
  const getCorrectSentence = (ex: SentenceExercise) =>
    ex.correctOrder
      .map((id) => ex.bricks.find((br) => br.id === id)?.text || "")
      .join(" ");

  const handleLearnNext = () => {
    if (learnIdx + 1 >= total) {
      // Done learning, start quiz
      setPhase("quiz");
      setCurrentIdx(0);
    } else {
      setLearnIdx((i) => i + 1);
    }
  };

  // --- Quiz phase helpers ---
  const shuffledBricks = useMemo(() => {
    if (!exercise) return [];
    return [...exercise.bricks].sort((a, b) => {
      const ha = a.id.charCodeAt(1) * 31 + a.text.charCodeAt(0);
      const hb = b.id.charCodeAt(1) * 31 + b.text.charCodeAt(0);
      return ha - hb;
    });
  }, [exercise]);

  const availableBricks = useMemo(() => {
    if (!exercise) return [];
    return shuffledBricks.filter((br) => !selectedBricks.includes(br.id));
  }, [shuffledBricks, selectedBricks, exercise]);

  const selectedBrickObjects = useMemo(() => {
    if (!exercise) return [];
    return selectedBricks
      .map((id) => exercise.bricks.find((br) => br.id === id))
      .filter(Boolean);
  }, [selectedBricks, exercise]);

  const handleSelectBrick = (brickId: string) => {
    if (isChecked) return;
    setSelectedBricks((prev) => [...prev, brickId]);
  };

  const handleRemoveBrick = (brickId: string) => {
    if (isChecked) return;
    setSelectedBricks((prev) => prev.filter((id) => id !== brickId));
  };

  const handleCheck = () => {
    if (!exercise) return;
    const correct =
      JSON.stringify(selectedBricks) === JSON.stringify(exercise.correctOrder);
    setIsCorrect(correct);
    setIsChecked(true);
    if (correct) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= total) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedBricks([]);
      setIsChecked(false);
      setIsCorrect(false);
      setShowExplanation(false);
    }
  };

  const handleRestart = () => {
    // Restart only the quiz, skip learning
    setPhase("quiz");
    setCurrentIdx(0);
    setSelectedBricks([]);
    setIsChecked(false);
    setIsCorrect(false);
    setScore(0);
    setShowExplanation(false);
    setFinished(false);
    setShowRule(false);
  };

  const handleRestartFull = () => {
    reset();
  };

  const isPerfect = score === total;

  if (!isOpen) return null;

  // Progress calculation
  const totalSteps = total * 2; // learn + quiz
  let currentStep: number;
  if (phase === "learn") {
    currentStep = learnIdx;
  } else if (finished) {
    currentStep = totalSteps;
  } else {
    currentStep = total + currentIdx;
  }
  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => handleClose()}>
        <DialogContent className="max-w-lg w-full max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-4 pb-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg font-bold">
                {locale === "ru" ? lesson.titleRu : lesson.titleEn}
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="mt-2">
              <Progress value={progressPercent} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {phase === "learn"
                  ? t("grammar.learnProgress", {
                      n: learnIdx + 1,
                      total,
                    })
                  : t("grammar.progress", {
                      n: currentIdx + 1,
                      total,
                    })}
              </p>
            </div>
          </DialogHeader>

          <div className="p-4">
            {/* ===================== LEARNING PHASE ===================== */}
            {phase === "learn" && learnExercise && (
              <>
                {/* Phase label */}
                <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  <Lightbulb className="w-3 h-3" />
                  {t("grammar.learnPhase")}
                </div>

                {/* Grammar rule — detailed if available */}
                <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-sm font-medium text-primary mb-1">
                    {t("grammar.rule")}
                  </p>
                  {(locale === "ru" ? lesson.ruleDetailRu : lesson.ruleDetailEn) ? (
                    <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">
                      {locale === "ru" ? lesson.ruleDetailRu : lesson.ruleDetailEn}
                    </p>
                  ) : (
                    <p className="text-sm text-foreground">
                      {locale === "ru" ? lesson.ruleRu : lesson.ruleEn}
                    </p>
                  )}
                </div>

                {/* Exercise card */}
                <Card className="mb-4">
                  <CardContent className="p-4 space-y-3">
                    {/* Prompt */}
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        {t("grammar.learnMeaning")}
                      </p>
                      <p className="text-base font-medium">
                        {locale === "ru"
                          ? learnExercise.promptRu
                          : learnExercise.promptEn}
                      </p>
                    </div>

                    {/* Correct Korean sentence */}
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        {t("grammar.learnKorean")}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="korean-text text-xl font-bold text-primary">
                          {getCorrectSentence(learnExercise)}
                        </p>
                      </div>
                      {/* Sentence transcription */}
                      {(locale === "ru" ? learnExercise.trRu : learnExercise.trEn) && (
                        <p className="text-sm text-muted-foreground italic mt-0.5">
                          {locale === "ru" ? learnExercise.trRu : learnExercise.trEn}
                        </p>
                      )}
                    </div>

                    {/* Word breakdown with transcriptions and meanings */}
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        {t("grammar.learnBreakdown")}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {learnExercise.correctOrder.map((id) => {
                          const brick = learnExercise.bricks.find(
                            (br) => br.id === id
                          );
                          if (!brick) return null;
                          const tr = locale === "ru" ? brick.trRu : brick.trEn;
                          const meaning = locale === "ru" ? brick.mRu : brick.mEn;
                          return (
                            <div
                              key={id}
                              className="inline-flex flex-col items-center rounded-md bg-primary/10 border border-primary/20 px-2.5 py-1.5 min-w-[48px]"
                            >
                              <span className="korean-text text-primary text-sm font-bold">
                                {brick.text}
                              </span>
                              {tr && (
                                <span className="text-[10px] text-muted-foreground italic">
                                  {tr}
                                </span>
                              )}
                              {meaning && (
                                <span className="text-[10px] text-muted-foreground font-medium">
                                  {meaning}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Explanation */}
                    <div className="p-2.5 rounded bg-muted/60 text-sm text-muted-foreground leading-relaxed">
                      {locale === "ru"
                        ? learnExercise.explanationRu
                        : learnExercise.explanationEn}
                    </div>
                  </CardContent>
                </Card>

                {/* Next / Start Quiz button */}
                <div className="flex justify-end">
                  <Button onClick={handleLearnNext} className="min-w-[140px]">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    {learnIdx + 1 >= total
                      ? t("grammar.startQuiz")
                      : t("grammar.learnNext")}
                  </Button>
                </div>
              </>
            )}

            {/* ===================== QUIZ PHASE ===================== */}
            {phase === "quiz" && (
              <>
                {!finished && (
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-600 dark:text-orange-400">
                    <Play className="w-3 h-3" />
                    {t("grammar.quizPhase")}
                  </div>
                )}

                {/* Show/hide rule toggle */}
                {!finished && (
                  showRule ? (
                    <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-primary mb-1">
                            {t("grammar.rule")}
                          </p>
                          <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">
                            {locale === "ru"
                              ? (lesson.ruleDetailRu || lesson.ruleRu)
                              : (lesson.ruleDetailEn || lesson.ruleEn)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 text-xs"
                        onClick={() => setShowRule(false)}
                      >
                        {t("grammar.hideRule")}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mb-3 text-xs text-muted-foreground"
                      onClick={() => setShowRule(true)}
                    >
                      <Lightbulb className="w-3 h-3 mr-1" />
                      {t("grammar.showRule")}
                    </Button>
                  )
                )}

                {finished ? (
                  /* Results screen */
                  <div className="text-center py-8">
                    <div className="text-5xl mb-4">
                      {isPerfect ? "🎉" : score >= total * 0.7 ? "👍" : "📚"}
                    </div>
                    <h3 className="text-xl font-bold mb-2">
                      {isPerfect
                        ? t("grammar.finishedPerfect")
                        : t("grammar.finished")}
                    </h3>
                    <p className="text-muted-foreground mb-1">
                      {t("grammar.scoreResult", { score, total })}
                    </p>
                    <p className="text-sm text-muted-foreground mb-2">
                      {t("grammar.accuracy")}:{" "}
                      {Math.round((score / total) * 100)}%
                    </p>

                    {!isPerfect && (
                      <p className="text-sm text-orange-600 dark:text-orange-400 mb-6">
                        {t("grammar.needPerfect")}
                      </p>
                    )}

                    <div className="flex gap-3 justify-center">
                      {!isPerfect ? (
                        <>
                          <Button variant="outline" onClick={handleRestartFull}>
                            {t("grammar.restartWithLesson")}
                          </Button>
                          <Button onClick={handleRestart}>
                            {t("grammar.retryQuiz")}
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => {
                            reset();
                            onClose(true);
                          }}
                          className="min-w-[160px]"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          {t("grammar.complete")}
                        </Button>
                      )}
                    </div>
                  </div>
                ) : exercise ? (
                  <>
                    {/* Prompt */}
                    <div className="mb-4">
                      <p className="text-base font-medium text-foreground">
                        {t("grammar.translate")}:
                      </p>
                      <p className="text-lg font-semibold text-primary mt-1">
                        {locale === "ru"
                          ? exercise.promptRu
                          : exercise.promptEn}
                      </p>
                    </div>

                    {/* Answer area */}
                    <div
                      className={`min-h-[60px] p-3 rounded-lg border-2 mb-4 flex flex-wrap gap-2 ${
                        isChecked
                          ? isCorrect
                            ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                            : "border-red-500 bg-red-50 dark:bg-red-950/20"
                          : "border-dashed border-muted-foreground/30 bg-muted/30"
                      }`}
                    >
                      {selectedBrickObjects.length === 0 && !isChecked && (
                        <p className="text-sm text-muted-foreground/50 self-center">
                          {t("grammar.tapToAdd")}
                        </p>
                      )}
                      {selectedBrickObjects.map((brick) => {
                        if (!brick) return null;
                        const tr = locale === "ru" ? brick.trRu : brick.trEn;
                        return (
                          <button
                            key={brick.id}
                            onClick={() => handleRemoveBrick(brick.id)}
                            disabled={isChecked}
                            className={`flex flex-col items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all min-w-[48px] ${
                              isChecked
                                ? isCorrect
                                  ? "bg-green-200 dark:bg-green-800 text-green-900 dark:text-green-100"
                                  : "bg-red-200 dark:bg-red-800 text-red-900 dark:text-red-100"
                                : "bg-primary text-primary-foreground hover:bg-primary/80 active:scale-95"
                            }`}
                          >
                            <span className="korean-text">{brick.text}</span>
                            {tr && <span className="text-[10px] italic font-normal opacity-75">{tr}</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback */}
                    {isChecked && (
                      <div className="mb-4">
                        {isCorrect ? (
                          <div>
                            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                              <Check className="w-5 h-5" />
                              <span className="font-medium">
                                {t("grammar.correct")}
                              </span>
                            </div>
                            {(locale === "ru" ? exercise.trRu : exercise.trEn) && (
                              <p className="text-xs text-muted-foreground italic mt-0.5 ml-7">
                                {locale === "ru" ? exercise.trRu : exercise.trEn}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div>
                            <p className="text-red-600 dark:text-red-400 font-medium mb-1">
                              {t("grammar.incorrect")}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {t("grammar.correctAnswer")}:{" "}
                              <span className="korean-text font-medium text-foreground">
                                {getCorrectSentence(exercise)}
                              </span>
                            </p>
                            {(locale === "ru" ? exercise.trRu : exercise.trEn) && (
                              <p className="text-xs text-muted-foreground italic mt-0.5">
                                {locale === "ru" ? exercise.trRu : exercise.trEn}
                              </p>
                            )}
                          </div>
                        )}

                        {!showExplanation ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-2 text-xs"
                            onClick={() => setShowExplanation(true)}
                          >
                            <Lightbulb className="w-3 h-3 mr-1" />
                            {t("grammar.showExplanation")}
                          </Button>
                        ) : (
                          <div className="mt-2 p-2 rounded bg-muted text-sm">
                            {locale === "ru"
                              ? exercise.explanationRu
                              : exercise.explanationEn}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Available bricks */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {availableBricks.map((brick) => {
                        const tr = locale === "ru" ? brick.trRu : brick.trEn;
                        const meaning = locale === "ru" ? brick.mRu : brick.mEn;
                        return (
                          <button
                            key={brick.id}
                            onClick={() => handleSelectBrick(brick.id)}
                            disabled={isChecked}
                            className="flex flex-col items-center px-3 py-1.5 rounded-md text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-95 transition-all disabled:opacity-50 shadow-sm border min-w-[48px]"
                          >
                            <span className="korean-text">{brick.text}</span>
                            {tr && <span className="text-[10px] text-muted-foreground italic font-normal">{tr}</span>}
                            {meaning && <span className="text-[10px] text-muted-foreground font-normal">{meaning}</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-3 justify-end">
                      {!isChecked ? (
                        <Button
                          onClick={handleCheck}
                          disabled={selectedBricks.length === 0}
                          className="min-w-[120px]"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          {t("grammar.check")}
                        </Button>
                      ) : (
                        <Button
                          onClick={handleNext}
                          className="min-w-[120px]"
                        >
                          <ArrowRight className="w-4 h-4 mr-2" />
                          {currentIdx + 1 >= total
                            ? t("grammar.seeResults")
                            : t("grammar.next")}
                        </Button>
                      )}
                    </div>
                  </>
                ) : null}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmExit} onOpenChange={setConfirmExit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("grammar.confirmExitTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("grammar.confirmExitDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("grammar.confirmExitStay")}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit}>
              {t("grammar.confirmExitLeave")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
