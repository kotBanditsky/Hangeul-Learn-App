export interface WordBrick {
  id: string;
  text: string;
  trRu?: string;
  trEn?: string;
  mRu?: string;
  mEn?: string;
}

export interface SentenceExercise {
  id: string;
  promptRu: string;
  promptEn: string;
  bricks: WordBrick[];
  correctOrder: string[];
  explanationRu: string;
  explanationEn: string;
  trRu?: string;
  trEn?: string;
}

export interface GrammarLesson {
  id: string;
  unit: number;
  order: number;
  titleRu: string;
  titleEn: string;
  descriptionRu: string;
  descriptionEn: string;
  ruleRu: string;
  ruleEn: string;
  ruleDetailRu?: string;
  ruleDetailEn?: string;
  exercises: SentenceExercise[];
}

export interface GrammarUnit {
  id: number;
  titleRu: string;
  titleEn: string;
  descriptionRu: string;
  descriptionEn: string;
  lessons: GrammarLesson[];
}

import unit1 from "./grammar/unit1.json";
import unit2 from "./grammar/unit2.json";
import unit3 from "./grammar/unit3.json";
import unit4 from "./grammar/unit4.json";
import unit5 from "./grammar/unit5.json";
import unit6 from "./grammar/unit6.json";
import unit7 from "./grammar/unit7.json";
import unit8 from "./grammar/unit8.json";
import unit9 from "./grammar/unit9.json";
import unit10 from "./grammar/unit10.json";
import unit11 from "./grammar/unit11.json";
import unit12 from "./grammar/unit12.json";

export const grammarUnits: GrammarUnit[] = [
  unit1, unit2, unit3, unit4, unit5, unit6,
  unit7, unit8, unit9, unit10, unit11, unit12,
] as GrammarUnit[];

export const allGrammarLessons: GrammarLesson[] = grammarUnits.flatMap((u) => u.lessons);
