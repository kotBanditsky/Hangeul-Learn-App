import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useI18n } from "@/i18n";
import type { KoreanWord } from "@shared/schema";
import { ArrowRight, Play } from "@/components/ui/icons";

interface LearningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLearningComplete: (words: KoreanWord[]) => void;
  data: KoreanWord[];
}

export function LearningModal({
  isOpen,
  onClose,
  onLearningComplete,
  data,
}: LearningModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studiedWords, setStudiedWords] = useState<Set<number>>(new Set());
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isLearningFinished, setIsLearningFinished] = useState(false);
  const { t, locale } = useI18n();

  // Shuffle and limit to 10 words
  const [learningWords, setLearningWords] = useState<KoreanWord[]>([]);

  useEffect(() => {
    if (isOpen && data.length > 0) {
      // Reset state when modal opens
      setCurrentIndex(0);
      setStudiedWords(new Set());
      setShowExitConfirm(false);
      setIsLearningFinished(false);
      
      // Shuffle and take first 10 words
      const shuffled = [...data].sort(() => Math.random() - 0.5);
      setLearningWords(shuffled.slice(0, 10));
    }
  }, [isOpen, data]);

  const currentWord = learningWords[currentIndex];
  const progress = ((currentIndex + 1) / learningWords.length) * 100;

  const resetState = useCallback(() => {
    setCurrentIndex(0);
    setStudiedWords(new Set());
    setShowExitConfirm(false);
    setIsLearningFinished(false);
    setLearningWords([]);
  }, []);

  const handleForceClose = useCallback(() => {
    onClose();
    resetState();
  }, [onClose, resetState]);

  const attemptClose = useCallback(() => {
    if (isLearningFinished) {
      handleForceClose();
    } else {
      setShowExitConfirm(true);
    }
  }, [isLearningFinished, handleForceClose]);

  const handleRemembered = () => {
    const newStudiedWords = new Set(studiedWords);
    newStudiedWords.add(currentIndex);
    setStudiedWords(newStudiedWords);

    if (currentIndex < learningWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Learning phase completed
      setIsLearningFinished(true);
    }
  };

  const handleStartQuiz = () => {
    const learnedWords = learningWords.filter((_, index) => studiedWords.has(index));
    handleForceClose();
    onLearningComplete(learnedWords);
  };

  if (!currentWord && !isLearningFinished) {
    return null;
  }

  return (
    <>
      <Dialog 
        open={isOpen} 
        onOpenChange={(open) => {
          if (!open) attemptClose();
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogTitle className="sr-only">
            {t("learningModal.title")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("learningModal.subtitle")}
          </DialogDescription>
          {!isLearningFinished ? (
            <>
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    {t("learningModal.title")}
                  </h2>
                  <p className="text-muted-foreground">
                    {t("learningModal.subtitle")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={attemptClose}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </Button>
              </div>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">
                    {t("learningModal.progress", { 
                      current: currentIndex + 1, 
                      total: learningWords.length 
                    })}
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Word Card */}
              <Card className="mb-6">
                <CardContent className="p-8 text-center">
                  <div className="space-y-6">
                    {/* Korean Word */}
                    <div className="korean-text text-6xl font-bold text-foreground">
                      {currentWord.korean}
                    </div>
                    
                    {/* Translation */}
                    <div className="text-2xl font-medium text-foreground">
                      {locale === "ru" ? currentWord.russian : currentWord.english || currentWord.russian}
                    </div>
                    
                    {/* Transcription */}
                    <div className="text-lg text-muted-foreground">
                      {locale === "ru" ? currentWord.transcription : currentWord.transcriptionEn || currentWord.transcription}
                    </div>

                  </div>
                </CardContent>
              </Card>

              {/* Action Button */}
              <div className="flex justify-center">
                <Button
                  onClick={handleRemembered}
                  size="lg"
                  className="px-8"
                >
                  {currentIndex < learningWords.length - 1 ? (
                    <>
                      {t("learningModal.remembered")}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  ) : (
                    t("learningModal.finish")
                  )}
                </Button>
              </div>
            </>
          ) : (
            /* Learning Completed */
            <div className="text-center py-8">
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎉</span>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  {t("learningModal.completed.title")}
                </h2>
                <p className="text-muted-foreground">
                  {t("learningModal.completed.description", { count: learningWords.length })}
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleStartQuiz}
                  size="lg"
                  className="w-full"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {t("learningModal.startQuiz")}
                </Button>
                <Button
                  onClick={handleForceClose}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  {t("learningModal.close")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("quizModal.confirmExitTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("learningModal.confirmExitDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowExitConfirm(false)}>
              {t("quizModal.confirmExitStay")}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleForceClose}>
              {t("quizModal.confirmExitLeave")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}