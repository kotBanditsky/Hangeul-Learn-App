import { useState, useMemo } from "react";
import Navigation from "@/components/layout/navigation";
import type { KoreanWord } from "@shared/schema";
import QuizModal from "@/components/quiz-modal";
import InputModal from "@/components/input-modal";
import { LearningModal } from "@/components/learning-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Keyboard, Search } from "../components/ui/icons";
import { useI18n } from "@/i18n";
import { useSettings } from "@/components/settings-context";
import { words as allWords } from "@/data/words";
import { categories as allCategories } from "@/data/categories";

export default function Words() {
  const { t, locale } = useI18n();
  const { learningMode } = useSettings();
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [inputModalOpen, setInputModalOpen] = useState(false);
  const [learningModalOpen, setLearningModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [displayLimit, setDisplayLimit] = useState(20);
  const [learnedWords, setLearnedWords] = useState<KoreanWord[]>([]);
  const [quizType, setQuizType] = useState<'choice' | 'input'>('choice');

  const handleStartLearning = (type: 'choice' | 'input') => {
    setQuizType(type);
    
    if (learningMode) {
      // Если режим изучения включен, сначала показываем обучающий модал
      setLearningModalOpen(true);
    } else {
      // Если режим изучения выключен, сразу запускаем викторину
      if (type === 'choice') {
        setQuizModalOpen(true);
      } else {
        setInputModalOpen(true);
      }
    }
  };

  const handleLearningComplete = (words: KoreanWord[]) => {
    setLearnedWords(words);
    setLearningModalOpen(false);
    
    // Открываем соответствующий модал викторины в зависимости от типа
    if (quizType === 'choice') {
      setQuizModalOpen(true);
    } else {
      setInputModalOpen(true);
    }
  };

  const handleQuizClose = () => {
    setQuizModalOpen(false);
    setLearnedWords([]); // Reset learned words for next session
  };

  const handleInputClose = () => {
    setInputModalOpen(false);
    setLearnedWords([]); // Reset learned words for next session
  };

  const koreanWords = allWords;

  const categoryMap = useMemo(() => {
    const map: Record<string, { ru: string; en: string }> = {};
    for (const c of allCategories) {
      map[c.slug] = { ru: c.nameRu, en: c.nameEn };
    }
    return map;
  }, []);

  const categories = useMemo(
    () => Object.keys(categoryMap).sort(),
    [categoryMap]
  );

  const filteredWords = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return koreanWords
      .filter((word) => {
        const meaning =
          locale === "ru" ? word.russian : word.english || word.russian;
        const matchesSearch =
          term === "" ||
          word.korean.toLowerCase().includes(term) ||
          word.russian.toLowerCase().includes(term) ||
          (word.english ? word.english.toLowerCase().includes(term) : false) ||
          word.transcription.toLowerCase().includes(term) ||
          meaning.toLowerCase().includes(term);
        const cat = (word as any).category || (word as any).categorySlug;
        const matchesCategory =
          selectedCategory === "all" || cat === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .slice(0, displayLimit);
  }, [koreanWords, searchTerm, selectedCategory, displayLimit, locale]);

  const loadMoreWords = () => {
    setDisplayLimit((prev) => prev + 20);
  };

  // СТИЛИ ЧИПОВ КАТЕГОРИЙ (фикс белого чипа "Семья").
  const baseChip =
    "inline-flex items-center gap-1 rounded-md border text-xs font-medium tracking-wide px-2.5 py-1 select-none shadow-sm transition-colors";

  const styleSet = {
    indigo:
      "bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-600 dark:text-indigo-300 border-indigo-500/40 dark:border-indigo-400",
    violet:
      "bg-violet-500/15 dark:bg-violet-500/25 text-violet-600 dark:text-violet-300 border-violet-500/40 dark:border-violet-400",
    fuchsia:
      "bg-fuchsia-500/15 dark:bg-fuchsia-500/25 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/40 dark:border-fuchsia-400",
    pink: "bg-pink-500/15 dark:bg-pink-500/25 text-pink-600 dark:text-pink-300 border-pink-500/40 dark:border-pink-400",
    rose: "bg-rose-500/15 dark:bg-rose-500/25 text-rose-600 dark:text-rose-300 border-rose-500/40 dark:border-rose-400",
    red: "bg-red-500/15 dark:bg-red-500/25 text-red-600 dark:text-red-300 border-red-500/40 dark:border-red-400",
    orange:
      "bg-orange-500/15 dark:bg-orange-500/25 text-orange-600 dark:text-orange-300 border-orange-500/40 dark:border-orange-400",
    amber:
      "bg-amber-500/15 dark:bg-amber-500/25 text-amber-600 dark:text-amber-300 border-amber-500/40 dark:border-amber-400",
    lime: "bg-lime-500/15 dark:bg-lime-500/25 text-lime-600 dark:text-lime-300 border-lime-500/40 dark:border-lime-400",
    green:
      "bg-green-500/15 dark:bg-green-500/25 text-green-600 dark:text-green-300 border-green-500/40 dark:border-green-400",
    emerald:
      "bg-emerald-500/15 dark:bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 border-emerald-500/40 dark:border-emerald-400",
    teal: "bg-teal-500/15 dark:bg-teal-500/25 text-teal-600 dark:text-teal-300 border-teal-500/40 dark:border-teal-400",
    cyan: "bg-cyan-500/15 dark:bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 border-cyan-500/40 dark:border-cyan-400",
    sky: "bg-sky-500/15 dark:bg-sky-500/25 text-sky-600 dark:text-sky-300 border-sky-500/40 dark:border-sky-400",
    blue: "bg-blue-500/15 dark:bg-blue-500/25 text-blue-600 dark:text-blue-300 border-blue-500/40 dark:border-blue-400",
    slate:
      "bg-slate-500/15 dark:bg-slate-500/25 text-slate-600 dark:text-slate-300 border-slate-500/40 dark:border-slate-400",
  } as const;

  const categoryStyleMap: Record<string, keyof typeof styleSet> = {
    Приветствие: "indigo",
    Эмоции: "rose",
    Семья: "violet",
    Еда: "emerald",
    Напитки: "teal",
    Время: "orange",
    Дом: "blue",
    Образование: "amber",
    Отношения: "fuchsia",
    География: "sky",
    Природа: "green",
    Животные: "lime",
    Цвета: "cyan",
    Спорт: "red",
    Технологии: "slate",
    Транспорт: "pink",
    Погода: "blue",
    Здоровье: "emerald",
    Финансы: "slate",
    Работа: "slate",
    Люди: "indigo",
    Общее: "slate",
    Тело: "rose",
    Искусство: "violet",
    Развлечения: "pink",
    Предметы: "slate",
    Одежда: "cyan",
    События: "orange",
  };

  const fallbackStyles = Object.values(styleSet);

  const getCategoryChipClasses = (category: string) => {
    const key = categoryStyleMap[category];
    if (key) return baseChip + " " + styleSet[key];
    const hash = Array.from(category).reduce((a, c) => a + c.charCodeAt(0), 0);
    const style = fallbackStyles[hash % fallbackStyles.length];
    return baseChip + " " + style;
  };

  // Старый механизм getCategoryColor удалён.

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Navigation />

      {/* Learning Modes */}
      <div className="mb-6 flex flex-wrap gap-3">
        <Button
          onClick={() => handleStartLearning('choice')}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-words-quiz"
        >
          <Play className="w-4 h-4 mr-2" />
          {t("wordsPage.quiz")}
        </Button>
        <Button
          onClick={() => handleStartLearning('input')}
          className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
          data-testid="button-words-input"
        >
          <Keyboard className="w-4 h-4 mr-2" />
          {t("wordsPage.input")}
        </Button>
      </div>

      <div>
        {/* Words List */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">
              {t("wordsPage.heading")}
            </h2>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger
                className="w-[180px]"
                data-testid="select-category-filter"
              >
                <SelectValue placeholder={t("wordsPage.allCategories")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t("wordsPage.allCategories")}
                </SelectItem>
                {categories.map((slug) => (
                  <SelectItem key={slug} value={slug}>
                    {locale === "ru"
                      ? categoryMap[slug].ru
                      : categoryMap[slug].en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder={t("wordsPage.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-word-search"
              />
            </div>
          </div>

          {/* Words Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredWords.map((word: any) => {
              const catSlug = word.categorySlug || word.category || "";
              const catNames = categoryMap[catSlug];
              const localizedCategory = catNames
                ? locale === "ru"
                  ? catNames.ru
                  : catNames.en
                : catSlug;
              return (
                <Card
                  key={word.id || word.korean}
                  className="word-card cursor-pointer hover:bg-primary/5 hover:border-primary/20 transition-all"
                  data-testid={`card-word-${word.korean}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="korean-text text-2xl font-bold text-foreground">
                          {word.korean}
                        </div>
                        <div>
                          <div className="text-foreground font-medium">
                            {locale === "ru"
                              ? word.russian
                              : word.english || word.russian}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {locale === "ru"
                              ? word.transcription
                              : word.transcriptionEn || word.transcription}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={getCategoryChipClasses(localizedCategory)}
                        >
                          {localizedCategory}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

          </div>

          {filteredWords.length < koreanWords.length && (
            <div className="flex justify-center pt-4">
              <Button
                onClick={loadMoreWords}
                variant="outline"
                data-testid="button-load-more"
              >
                {t("wordsPage.loadMore", { defaultValue: "Load more" })}
              </Button>
            </div>
          )}
      </div>

      <LearningModal
        isOpen={learningModalOpen}
        onClose={() => setLearningModalOpen(false)}
        data={koreanWords}
        onLearningComplete={handleLearningComplete}
      />

      <QuizModal
        isOpen={quizModalOpen}
        onClose={handleQuizClose}
        type="words"
        data={learnedWords.length > 0 ? learnedWords : koreanWords}
      />

      <InputModal
        isOpen={inputModalOpen}
        onClose={handleInputClose}
        type="words"
        data={learnedWords.length > 0 ? learnedWords : koreanWords}
      />
    </div>
  );
}
