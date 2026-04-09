import type { HangulCharacter } from "@shared/schema";

export const consonants: HangulCharacter[] = [
  { character: "ㄱ", transcription: "г/к", transcriptionEn: "g/k", type: "consonant", group: "basic" },
  { character: "ㄴ", transcription: "н", transcriptionEn: "n", type: "consonant", group: "basic" },
  { character: "ㄷ", transcription: "д/т", transcriptionEn: "d/t", type: "consonant", group: "basic" },
  { character: "ㄹ", transcription: "р/л", transcriptionEn: "r/l", type: "consonant", group: "basic" },
  { character: "ㅁ", transcription: "м", transcriptionEn: "m", type: "consonant", group: "basic" },
  { character: "ㅂ", transcription: "б/п", transcriptionEn: "b/p", type: "consonant", group: "basic" },
  { character: "ㅅ", transcription: "с", transcriptionEn: "s", type: "consonant", group: "basic" },
  { character: "ㅇ", transcription: "нг", transcriptionEn: "ng", type: "consonant", group: "basic" },
  { character: "ㅈ", transcription: "дж/ч", transcriptionEn: "j/ch", type: "consonant", group: "basic" },
  { character: "ㅊ", transcription: "ч", transcriptionEn: "ch", type: "consonant", group: "basic" },
  { character: "ㅋ", transcription: "кх", transcriptionEn: "kʰ", type: "consonant", group: "basic" },
  { character: "ㅌ", transcription: "тх", transcriptionEn: "tʰ", type: "consonant", group: "basic" },
  { character: "ㅍ", transcription: "пх", transcriptionEn: "pʰ", type: "consonant", group: "basic" },
  { character: "ㅎ", transcription: "х", transcriptionEn: "h", type: "consonant", group: "basic" },
  // fortis
  { character: "ㄲ", transcription: "кк", transcriptionEn: "kk", type: "consonant", group: "fortis" },
  { character: "ㄸ", transcription: "тт", transcriptionEn: "tt", type: "consonant", group: "fortis" },
  { character: "ㅃ", transcription: "пп", transcriptionEn: "pp", type: "consonant", group: "fortis" },
  { character: "ㅆ", transcription: "сс", transcriptionEn: "ss", type: "consonant", group: "fortis" },
  { character: "ㅉ", transcription: "чч", transcriptionEn: "jj", type: "consonant", group: "fortis" },
];

export const vowels: HangulCharacter[] = [
  { character: "ㅏ", transcription: "а", transcriptionEn: "a", type: "vowel", group: "simple" },
  { character: "ㅑ", transcription: "я", transcriptionEn: "ya", type: "vowel", group: "simple" },
  { character: "ㅓ", transcription: "о", transcriptionEn: "eo", type: "vowel", group: "simple" },
  { character: "ㅕ", transcription: "ё", transcriptionEn: "yeo", type: "vowel", group: "simple" },
  { character: "ㅗ", transcription: "о", transcriptionEn: "o", type: "vowel", group: "simple" },
  { character: "ㅛ", transcription: "ё", transcriptionEn: "yo", type: "vowel", group: "simple" },
  { character: "ㅜ", transcription: "у", transcriptionEn: "u", type: "vowel", group: "simple" },
  { character: "ㅠ", transcription: "ю", transcriptionEn: "yu", type: "vowel", group: "simple" },
  { character: "ㅡ", transcription: "ы", transcriptionEn: "eu", type: "vowel", group: "simple" },
  { character: "ㅣ", transcription: "и", transcriptionEn: "i", type: "vowel", group: "simple" },
  { character: "ㅐ", transcription: "э", transcriptionEn: "ae", type: "vowel", group: "complex" },
  { character: "ㅒ", transcription: "йэ", transcriptionEn: "yae", type: "vowel", group: "complex" },
  { character: "ㅔ", transcription: "е", transcriptionEn: "e", type: "vowel", group: "complex" },
  { character: "ㅖ", transcription: "йе", transcriptionEn: "ye", type: "vowel", group: "complex" },
  { character: "ㅘ", transcription: "уа", transcriptionEn: "wa", type: "vowel", group: "complex" },
  { character: "ㅙ", transcription: "уэ", transcriptionEn: "wae", type: "vowel", group: "complex" },
  { character: "ㅚ", transcription: "уэ/ве", transcriptionEn: "oe", type: "vowel", group: "complex" },
  { character: "ㅝ", transcription: "во", transcriptionEn: "wo", type: "vowel", group: "complex" },
  { character: "ㅞ", transcription: "вэ", transcriptionEn: "we", type: "vowel", group: "complex" },
  { character: "ㅟ", transcription: "ви", transcriptionEn: "wi", type: "vowel", group: "complex" },
  { character: "ㅢ", transcription: "ыи/ый", transcriptionEn: "ui", type: "vowel", group: "complex" },
];

export const allHangul: HangulCharacter[] = [...consonants, ...vowels];
