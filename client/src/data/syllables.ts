import type { Syllable } from "@shared/schema";

const initials: [string, string][] = [
  ["ㄱ", "g"], ["ㄴ", "n"], ["ㄷ", "d"], ["ㄹ", "r"],
  ["ㅁ", "m"], ["ㅂ", "b"], ["ㅅ", "s"], ["ㅇ", ""],
  ["ㅈ", "j"], ["ㅊ", "ch"], ["ㅋ", "k"], ["ㅌ", "t"],
  ["ㅍ", "p"], ["ㅎ", "h"],
];

const vowelJamo: [string, string][] = [
  ["ㅏ", "a"], ["ㅑ", "ya"], ["ㅓ", "eo"], ["ㅕ", "yeo"],
  ["ㅗ", "o"], ["ㅛ", "yo"], ["ㅜ", "u"], ["ㅠ", "yu"],
  ["ㅡ", "eu"], ["ㅣ", "i"], ["ㅐ", "ae"], ["ㅔ", "e"],
  ["ㅖ", "ye"], ["ㅘ", "wa"], ["ㅙ", "wae"], ["ㅚ", "oe"],
  ["ㅝ", "wo"], ["ㅞ", "we"], ["ㅟ", "wi"], ["ㅢ", "ui"],
];

const finals: [string, string][] = [
  ["", ""], ["ㄴ", "n"], ["ㄹ", "l"], ["ㄱ", "k"],
  ["ㅁ", "m"], ["ㅂ", "p"], ["ㅇ", "ng"], ["ㅅ", "t"],
  ["ㄷ", "t"],
];

const base: [string, string][] = [
  ["가", "ga"], ["나", "na"], ["다", "da"], ["라", "ra"],
  ["마", "ma"], ["바", "ba"], ["사", "sa"], ["아", "a"],
  ["자", "ja"], ["차", "cha"], ["카", "ka"], ["타", "ta"],
  ["파", "pa"], ["하", "ha"],
];

const jongseongList = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ",
  "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ",
  "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

// Unicode standard ordering for Hangul composition
const choseongOrder = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];
const jungseongOrder = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ",
  "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ",
];

function compose(initial: string, vowel: string, final: string): string | null {
  const ci = choseongOrder.indexOf(initial);
  const vi = jungseongOrder.indexOf(vowel);
  const fi = final ? jongseongList.indexOf(final) : 0;
  if (ci < 0 || vi < 0 || fi < 0) return null;
  const code = 0xac00 + (ci * 21 + vi) * 28 + fi;
  return String.fromCharCode(code);
}

function romanToRu(r: string): string {
  return r
    .replace(/ng$/g, "нг")
    .replace(/ng/g, "нг")
    .replace(/l/g, "ль")
    .replace(/L/g, "Ль")
    .replace(/yae/g, "йэ")
    .replace(/yeo/g, "ё")
    .replace(/wae/g, "вэ")
    .replace(/ae/g, "э")
    .replace(/ya/g, "я")
    .replace(/yo/g, "йо")
    .replace(/yu/g, "ю")
    .replace(/ye/g, "е")
    .replace(/eu/g, "ы")
    .replace(/ui/g, "ыи")
    .replace(/wa/g, "ва")
    .replace(/we/g, "вэ")
    .replace(/wi/g, "ви")
    .replace(/wo/g, "во")
    .replace(/oe/g, "вэ")
    .replace(/eo/g, "о")
    .replace(/ch/g, "ч")
    .replace(/g/g, "г")
    .replace(/k/g, "к")
    .replace(/d/g, "д")
    .replace(/t/g, "т")
    .replace(/b/g, "б")
    .replace(/p/g, "п")
    .replace(/s/g, "с")
    .replace(/j/g, "дж")
    .replace(/m/g, "м")
    .replace(/n/g, "н")
    .replace(/r/g, "р")
    .replace(/h/g, "х")
    .replace(/a/g, "а")
    .replace(/e/g, "э")
    .replace(/i/g, "и")
    .replace(/o/g, "о")
    .replace(/u/g, "у");
}

function generateSyllables(limit = 500): Syllable[] {
  const outMap = new Map<string, Syllable>();

  for (const [block, roman] of base) {
    outMap.set(block, { block, romanEn: roman, romanRu: romanToRu(roman) });
  }

  outer: for (const [iniJ, iniR] of initials) {
    for (const [vowJ, vowR] of vowelJamo) {
      for (const [finJ, finR] of finals) {
        if (outMap.size >= limit) break outer;
        const block = compose(iniJ, vowJ, finJ);
        if (!block) continue;
        if (outMap.has(block)) continue;
        const romanEn = iniR + vowR + finR;
        outMap.set(block, { block, romanEn, romanRu: romanToRu(romanEn) });
      }
    }
  }

  const arr = Array.from(outMap.values());
  arr.forEach((s, idx) => (s.frequency = idx + 1));
  return arr.slice(0, limit);
}

export const syllables: Syllable[] = generateSyllables(500);
