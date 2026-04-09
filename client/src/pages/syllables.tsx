import { useState } from "react";
import QuizModal from "@/components/quiz-modal";
import InputModal from "@/components/input-modal";
import { Button } from "@/components/ui/button";
import { Play, Keyboard } from "@/components/ui/icons";
import Navigation from "@/components/layout/navigation";
import { useI18n } from "@/i18n";
import { romanToRu } from "@/lib/romanization";
import { syllables as allSyllables } from "@/data/syllables";

export default function SyllablesPage() {
  const { locale, t } = useI18n();
  const [showQuiz, setShowQuiz] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(1000);

  const mapped = allSyllables.map((s, idx) => {
    const romanRu = s.romanRu || s.romanEn || "";
    const romanEn = s.romanEn || "";
    return {
      id: String(idx + 1),
      block: s.block,
      roman: romanRu,
      romanRu,
      romanEn,
    };
  });

  const filtered = query.trim()
    ? mapped.filter(
        (s) =>
          s.block.includes(query.trim()) ||
          s.roman.toLowerCase().includes(query.trim().toLowerCase())
      )
    : mapped;
  const needsLazy = filtered.length > visibleCount;
  const slice = needsLazy ? filtered.slice(0, visibleCount) : filtered;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Navigation />

      {/* Learning Modes */}
      <div className="mb-6 flex flex-wrap gap-3">
        <Button
          onClick={() => setShowQuiz(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-syllables-quiz"
        >
          <Play className="w-4 h-4 mr-2" />
          {t("syllables.quiz")}
        </Button>
        <Button
          onClick={() => setShowInput(true)}
          className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
          data-testid="button-syllables-input"
        >
          <Keyboard className="w-4 h-4 mr-2" />
          {t("syllables.input")}
        </Button>
      </div>

      <div>
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">
            {t("syllables.heading", { count: mapped.length })}
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm">
            {t("syllables.description")}
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-start gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (visibleCount < 1000) setVisibleCount(1000);
              }}
              placeholder={t("syllables.searchPlaceholder")}
              className="w-full px-3 py-2 rounded-md border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
            {needsLazy && (
              <button
                onClick={() => setVisibleCount((c) => c + 1000)}
                className="text-sm font-medium text-primary hover:underline whitespace-nowrap mt-2 sm:mt-0"
                type="button"
              >
                {t("syllables.showMore")} (+1000)
              </button>
            )}
          </div>
        </div>

        {slice.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8">
            {t("syllables.noResults")}
          </div>
        ) : (
          <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-12 gap-2">
            {slice.map((s) => {
              const romanBase =
                locale === "ru" ? s.romanRu || s.roman : s.romanEn || s.roman;
              const ru = locale === "ru" ? romanToRu(romanBase) : romanBase;
              return (
                <div
                  key={s.id}
                  className="group text-center rounded-md bg-background border border-border hover:bg-primary/10 transition p-1 flex flex-col items-center justify-center cursor-pointer"
                >
                  <span className="korean-text text-lg sm:text-xl font-medium leading-none mb-1">
                    {s.block}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-muted-foreground tracking-tight">
                    {ru}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <QuizModal
        isOpen={showQuiz}
        onClose={() => setShowQuiz(false)}
        type="syllables"
        data={mapped}
      />
      <InputModal
        isOpen={showInput}
        onClose={() => setShowInput(false)}
        type="syllables"
        data={mapped}
      />
    </div>
  );
}
