import { Locale } from "@/i18n";

interface HintEntry {
  keys: string[];
  ru: string;
  en: string;
}

const HINTS: HintEntry[] = [
  {
    keys: ["г/к", "к/г", "g/k", "k/g"],
    ru: "Г — между гласными или после звонких; К — в начале слога, в конце и перед глухими.",
    en: "g between vowels or after voiced sounds; k at the start or end of a syllable and before voiceless ones.",
  },
  {
    keys: ["д/т", "т/д", "d/t", "t/d"],
    ru: "Д звучит между гласными и звонкими; Т — в начале слога, в конце и перед глухими.",
    en: "d is used between vowels or voiced sounds; t starts or ends a syllable and appears before voiceless sounds.",
  },
  {
    keys: ["б/п", "п/б", "b/p", "p/b"],
    ru: "Б — между гласными или после звонких; П — в начале слога, в конце и перед глухими.",
    en: "b between vowels or after voiced sounds; p at the start or end of a syllable and before voiceless sounds.",
  },
  {
    keys: ["р/л", "л/р", "r/l", "l/r"],
    ru: "Р слышится в начале слога и между гласными; Л — в конце слога или перед согласной.",
    en: "r appears at the start of a syllable or between vowels; l is used at the syllable ending or before another consonant.",
  },
  {
    keys: ["дж/ч", "ч/дж", "j/ch", "ch/j"],
    ru: "Дж — между гласными или после звонких; Ч — в начале слова и перед гласной.",
    en: "j (dj) between vowels or after voiced sounds; ch at the start of a word and before vowels.",
  },
];

export function getPronunciationHint(
  option: string,
  locale: Locale
): string | null {
  if (!option) return null;
  const normalized = option.toLowerCase().replace(/\s+/g, "");
  const rule = HINTS.find((entry) => entry.keys.includes(normalized));
  if (!rule) return null;
  return locale === "en" ? rule.en : rule.ru;
}
