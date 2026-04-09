import { useState } from "react";
import Navigation from "@/components/layout/navigation";
import type { HangulCharacter } from "@shared/schema";
import QuizModal from "@/components/quiz-modal";
import InputModal from "@/components/input-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Keyboard } from "../components/ui/icons";
import { useI18n } from "@/i18n";
import { allHangul, consonants, vowels } from "@/data/hangul";

// Local romanization maps (Revised Romanization / common beginners hints)
const ROMA_CONSONANTS: Record<string, string> = {
  ㄱ: "g/k",
  ㄴ: "n",
  ㄷ: "d/t",
  ㄹ: "r/l",
  ㅁ: "m",
  ㅂ: "b/p",
  ㅅ: "s",
  ㅇ: "ng",
  ㅈ: "j/ch",
  ㅊ: "ch",
  ㅋ: "k",
  ㅌ: "t",
  ㅍ: "p",
  ㅎ: "h",
  // double consonants
  ㄲ: "kk",
  ㄸ: "tt",
  ㅃ: "pp",
  ㅆ: "ss",
  ㅉ: "jj",
};

const ROMA_VOWELS: Record<string, string> = {
  ㅏ: "a",
  ㅑ: "ya",
  ㅓ: "eo",
  ㅕ: "yeo",
  ㅗ: "o",
  ㅛ: "yo",
  ㅜ: "u",
  ㅠ: "yu",
  ㅡ: "eu",
  ㅣ: "i",
  // complex vowels
  ㅐ: "ae",
  ㅒ: "yae",
  ㅔ: "e",
  ㅖ: "ye",
  ㅘ: "wa",
  ㅙ: "wae",
  ㅚ: "oe",
  ㅝ: "wo",
  ㅞ: "we",
  ㅟ: "wi",
  ㅢ: "ui",
};

export default function Hangul() {
  const { t, locale } = useI18n();
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [inputModalOpen, setInputModalOpen] = useState(false);

  const hangulCharacters = allHangul;
  const basicConsonants = consonants.filter(
    (c) => !["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"].includes(c.character)
  );
  const fortisConsonants = consonants.filter((c) =>
    ["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"].includes(c.character)
  );
  const complexVowels = vowels.filter((v) =>
    ["ㅐ", "ㅒ", "ㅔ", "ㅖ", "ㅘ", "ㅙ", "ㅚ", "ㅝ", "ㅞ", "ㅟ", "ㅢ"].includes(
      v.character
    )
  );
  const simpleVowels = vowels.filter(
    (v) => !complexVowels.some((cv) => cv.character === v.character)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Navigation />

      {/* Learning Modes */}
      <div className="mb-6 flex flex-wrap gap-3">
        <Button
          onClick={() => setQuizModalOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-hangul-quiz"
        >
          <Play className="w-4 h-4 mr-2" />
          {t("hangul.quiz")}
        </Button>
        <Button
          onClick={() => setInputModalOpen(true)}
          className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
          data-testid="button-hangul-input"
        >
          <Keyboard className="w-4 h-4 mr-2" />
          {t("hangul.input")}
        </Button>
      </div>

      <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">
            {t("hangul.heading")}
          </h2>

          {/* Consonants */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {t("hangul.consonants")}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {consonants
                .filter(
                  (c) => !["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"].includes(c.character)
                )
                .map((consonant) => (
                  <Card
                    key={consonant.id}
                    className="hangul-card cursor-pointer hover:bg-primary/5 hover:border-primary/20 transition-all"
                    data-testid={`card-hangul-${consonant.character}`}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="korean-text text-3xl font-bold text-foreground mb-2">
                        {consonant.character}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {locale === "en"
                          ? consonant.transcriptionEn ||
                            ROMA_CONSONANTS[consonant.character] ||
                            consonant.transcription
                          : consonant.transcription}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>

          {/* Extra (double) consonants */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {t("hangul.extraConsonants")}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {consonants
                .filter((c) =>
                  ["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"].includes(c.character)
                )
                .map((c) => (
                  <Card
                    key={c.id}
                    className="hangul-card cursor-pointer hover:bg-primary/5 hover:border-primary/20 transition-all"
                  >
                    <CardContent className="p-4 text-center">
                      <div className="korean-text text-3xl font-bold text-foreground mb-2">
                        {c.character}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {locale === "en"
                          ? c.transcriptionEn ||
                            ROMA_CONSONANTS[c.character] ||
                            c.transcription
                          : c.transcription}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>

          {/* Vowels */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {t("hangul.vowels")}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {simpleVowels.map((vowel) => (
                <Card
                  key={vowel.id}
                  className="hangul-card cursor-pointer hover:bg-secondary/5 hover:border-secondary/20 transition-all"
                  data-testid={`card-hangul-${vowel.character}`}
                >
                  <CardContent className="p-4 text-center">
                    <div className="korean-text text-3xl font-bold text-foreground mb-2">
                      {vowel.character}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {locale === "en"
                        ? vowel.transcriptionEn ||
                          ROMA_VOWELS[vowel.character] ||
                          vowel.transcription
                        : vowel.transcription}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Complex vowels & diphthongs */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {t("hangul.extraVowels")}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {vowels
                .filter((v) =>
                  [
                    "ㅐ",
                    "ㅒ",
                    "ㅔ",
                    "ㅖ",
                    "ㅘ",
                    "ㅙ",
                    "ㅚ",
                    "ㅝ",
                    "ㅞ",
                    "ㅟ",
                    "ㅢ",
                  ].includes(v.character)
                )
                .map((v) => (
                  <Card
                    key={v.id}
                    className="hangul-card cursor-pointer hover:bg-secondary/5 hover:border-secondary/20 transition-all"
                  >
                    <CardContent className="p-4 text-center">
                      <div className="korean-text text-3xl font-bold text-foreground mb-2">
                        {v.character}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {locale === "en"
                          ? v.transcriptionEn ||
                            ROMA_VOWELS[v.character] ||
                            v.transcription
                          : v.transcription}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
      </div>

      <QuizModal
        isOpen={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        type="hangul"
        data={hangulCharacters}
      />

      <InputModal
        isOpen={inputModalOpen}
        onClose={() => setInputModalOpen(false)}
        type="hangul"
        data={hangulCharacters}
      />
    </div>
  );
}
