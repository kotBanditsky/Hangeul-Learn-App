import { useState } from "react";
import Navigation from "@/components/layout/navigation";
import type { KoreanWord } from "@shared/schema";
import QuizModal from "@/components/quiz-modal";
import InputModal from "@/components/input-modal";
import { LearningModal } from "@/components/learning-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Play, Keyboard, BookOpen } from "../components/ui/icons";
import { useI18n } from "@/i18n";
import { useSettings } from "@/components/settings-context";
import { useProgress } from "@/hooks/use-progress";
import { useLocation } from "wouter";
import { allHangul } from "@/data/hangul";
import { words as allWords } from "@/data/words";
import { syllables as allSyllablesData } from "@/data/syllables";

export default function Home() {
  const { t } = useI18n();
  const { learningMode } = useSettings();
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [inputModalOpen, setInputModalOpen] = useState(false);
  const [learningModalOpen, setLearningModalOpen] = useState(false);
  const [learnedWords, setLearnedWords] = useState<KoreanWord[]>([]);
  const [quizType, setQuizType] = useState<"hangul" | "words" | "syllables">(
    "hangul"
  );
  const [inputType, setInputType] = useState<"hangul" | "words" | "syllables">(
    "hangul"
  );
  const [wordsQuizType, setWordsQuizType] = useState<'choice' | 'input'>('choice');

  const { progress } = useProgress();
  const [, setLocation] = useLocation();

  const hangulCharacters = allHangul;
  const koreanWords = allWords;

  const startHangulQuiz = () => {
    setQuizType("hangul");
    setQuizModalOpen(true);
  };

  const startWordsQuiz = () => {
    setWordsQuizType('choice');
    
    if (learningMode) {
      // Если режим изучения включен, сначала показываем обучающий модал
      setLearningModalOpen(true);
    } else {
      // Если режим изучения выключен, сразу запускаем викторину
      setQuizType("words");
      setQuizModalOpen(true);
    }
  };
  const startSyllablesQuiz = () => {
    setQuizType("syllables");
    setQuizModalOpen(true);
  };

  const startHangulInput = () => {
    setInputType("hangul");
    setInputModalOpen(true);
  };

  const startWordsInput = () => {
    setWordsQuizType('input');
    
    if (learningMode) {
      // Если режим изучения включен, сначала показываем обучающий модал
      setLearningModalOpen(true);
    } else {
      // Если режим изучения выключен, сразу запускаем ввод ответа
      setInputType("words");
      setInputModalOpen(true);
    }
  };
  const startSyllablesInput = () => {
    setInputType("syllables");
    setInputModalOpen(true);
  };

  const handleLearningComplete = (words: KoreanWord[]) => {
    setLearnedWords(words);
    setLearningModalOpen(false);
    
    // Открываем соответствующий модал в зависимости от типа
    if (wordsQuizType === 'choice') {
      setQuizType("words");
      setQuizModalOpen(true);
    } else {
      setInputType("words");
      setInputModalOpen(true);
    }
  };

  const handleQuizClose = () => {
    setQuizModalOpen(false);
    setLearnedWords([]); // Сбрасываем изученные слова для следующей сессии
  };

  const handleInputClose = () => {
    setInputModalOpen(false);
    setLearnedWords([]); // Сбрасываем изученные слова для следующей сессии
  };

  const syllableItems = allSyllablesData.map((s, idx) => ({
    id: String(idx + 1),
    block: s.block,
    roman: s.romanRu || s.romanEn || "",
    romanRu: s.romanRu || "",
    romanEn: s.romanEn || "",
  }));

  const hangulLearned = progress?.hangulLearned || 0;
  const wordsLearned = progress?.wordsLearned || 0;
  const accuracy =
    progress?.correctAnswers && progress?.incorrectAnswers
      ? Math.round(
          (progress.correctAnswers /
            (progress.correctAnswers + progress.incorrectAnswers)) *
            100
        )
      : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Navigation />

      {/* Hero Section */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-4">
          {t("hero.title")}
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("hero.subtitle")}
        </p>
      </div>

      {/* Learning Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {/* Hangul Learning */}
        <Card className="flex flex-col">
          <CardContent className="p-6 flex flex-col flex-1 items-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
              <span className="korean-text text-primary text-2xl font-bold">
                ㄱ
              </span>
            </div>
            <CardTitle className="text-xl mb-1">
              {t("home.cards.hangul.title")}
            </CardTitle>
            <p className="text-muted-foreground mb-4">
              {t("home.cards.hangul.subtitle")}
            </p>
            <div className="space-y-3 mt-auto w-full">
              <Button
                onClick={startHangulQuiz}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-hangul-quiz"
              >
                <Play className="w-4 h-4 mr-2" />
                {t("home.modes.choice")}
              </Button>
              <Button
                onClick={startHangulInput}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                data-testid="button-start-hangul-input"
              >
                <Keyboard className="w-4 h-4 mr-2" />
                {t("home.modes.input")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Words Learning */}
        <Card className="flex flex-col">
          <CardContent className="p-6 flex flex-col flex-1 items-center text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400/25 via-amber-500/20 to-amber-600/30 dark:from-amber-300/25 dark:via-amber-400/25 dark:to-amber-500/30 rounded-lg flex items-center justify-center mb-3 ring-1 ring-amber-500/50 shadow-sm">
              <span className="korean-text text-amber-500 dark:text-amber-300 text-xl font-bold drop-shadow-sm">
                단어
              </span>
            </div>
            <CardTitle className="text-xl mb-1">
              {t("home.cards.words.title")}
            </CardTitle>
            <p className="text-muted-foreground mb-4">
              {t("home.cards.words.subtitle")}
            </p>
            <div className="space-y-3 mt-auto w-full">
              <Button
                onClick={startWordsQuiz}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-words-quiz"
              >
                <Play className="w-4 h-4 mr-2" />
                {t("home.modes.choice")}
              </Button>
              <Button
                onClick={startWordsInput}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                data-testid="button-start-words-input"
              >
                <Keyboard className="w-4 h-4 mr-2" />
                {t("home.modes.input")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Syllables Learning */}
        <Card className="flex flex-col">
          <CardContent className="p-6 flex flex-col flex-1 items-center text-center">
            <div className="w-12 h-12 bg-indigo-500/15 rounded-lg flex items-center justify-center mb-3">
              <span className="korean-text text-indigo-400 text-xl font-bold">
                가
              </span>
            </div>
            <CardTitle className="text-xl mb-1">
              {t("home.cards.syllables.title")}
            </CardTitle>
            <p className="text-muted-foreground mb-4">
              {t("home.cards.syllables.subtitle")}
            </p>
            <div className="space-y-3 mt-auto w-full">
              <Button
                onClick={startSyllablesQuiz}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-syllables-quiz"
              >
                <Play className="w-4 h-4 mr-2" />
                {t("home.modes.choice")}
              </Button>
              <Button
                onClick={startSyllablesInput}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                data-testid="button-start-syllables-input"
              >
                <Keyboard className="w-4 h-4 mr-2" />
                {t("home.modes.input")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Grammar */}
        <Card className="flex flex-col">
          <CardContent className="p-6 flex flex-col flex-1 items-center text-center">
            <div className="w-12 h-12 bg-emerald-500/15 rounded-lg flex items-center justify-center mb-3">
              <BookOpen className="w-6 h-6 text-emerald-500" />
            </div>
            <CardTitle className="text-xl mb-1">
              {t("home.cards.grammar.title")}
            </CardTitle>
            <p className="text-muted-foreground mb-4">
              {t("home.cards.grammar.subtitle")}
            </p>
            <div className="mt-auto w-full">
              <Button
                onClick={() => setLocation("/grammar")}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-start-grammar"
              >
                <Play className="w-4 h-4 mr-2" />
                {t("home.cards.grammar.title")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* About Section */}
      <section className="mb-16 max-w-3xl mx-auto text-center">
        <h3 className="text-2xl font-semibold text-foreground mb-4">
          {t("home.about.title")}
        </h3>
        <p className="text-muted-foreground leading-relaxed mb-4">
          {t("home.about.p1")}
        </p>
        <p className="text-muted-foreground leading-relaxed">
          {t("home.about.p2")}
        </p>
      </section>

      <LearningModal
        isOpen={learningModalOpen}
        onClose={() => setLearningModalOpen(false)}
        data={koreanWords}
        onLearningComplete={handleLearningComplete}
      />

      <QuizModal
        isOpen={quizModalOpen}
        onClose={handleQuizClose}
        type={quizType}
        data={
          quizType === "hangul"
            ? hangulCharacters
            : quizType === "words"
            ? (learnedWords.length > 0 ? learnedWords : koreanWords)
            : syllableItems
        }
      />

      <InputModal
        isOpen={inputModalOpen}
        onClose={handleInputClose}
        type={inputType}
        data={
          inputType === "hangul"
            ? hangulCharacters
            : inputType === "words"
            ? (learnedWords.length > 0 ? learnedWords : koreanWords)
            : syllableItems
        }
      />
    </div>
  );
}
