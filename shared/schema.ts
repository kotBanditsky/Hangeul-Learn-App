export interface HangulCharacter {
  id?: string;
  character: string;
  transcription: string; // ru
  transcriptionEn?: string | null;
  type: "consonant" | "vowel";
  group?: "basic" | "fortis" | "simple" | "complex";
  description?: string | null;
}
export interface KoreanWord {
  id?: string;
  korean: string;
  russian: string;
  english?: string | null;
  transcription: string; // ru
  transcriptionEn?: string | null;
  categorySlug?: string | null;
}
export interface WordCategory {
  slug: string;
  nameRu: string;
  nameEn: string;
}
export interface Syllable {
  id?: string;
  block: string;
  romanRu: string;
  romanEn: string;
  frequency?: number;
}
// Детальная статистика для каждого модуля
export interface ModuleStats {
  // Викторины
  quizStarts: number;        // Запуски викторин
  quizCompleted: number;     // Пройдено викторин
  quizPerfect: number;       // Идеально викторин (100% правильных ответов)
  quizCorrectAnswers: number; // Всего правильных ответов в викторинах
  quizTotalAnswers: number;   // Всего ответов в викторинах
  
  // Ввод
  inputStarts: number;       // Запуски ввода
  inputCompleted: number;    // Пройдено ввода
  inputPerfect: number;      // Идеально ввода (100% правильных ответов)
  inputCorrectAnswers: number; // Всего правильных ответов во вводах
  inputTotalAnswers: number;   // Всего ответов во вводах
}

export interface UserProgress {
  id?: string;
  userId: string;
  totalScore: number;
  streakDays: number;
  correctAnswers: number;
  incorrectAnswers: number;
  hangulLearned: number;
  syllablesLearned?: number; // newly added, optional for backward compat
  wordsLearned: number;
  lastStudyDate: Date | null;
  
  // Детальная статистика по модулям
  hangulStats?: ModuleStats;
  syllablesStats?: ModuleStats;
  wordsStats?: ModuleStats;
  
  // Система достижений
  unlockedAchievements?: string[]; // ID разблокированных достижений
  achievementPoints?: number; // Общие очки за достижения
}
export interface StudySession {
  id?: string;
  userId: string | null;
  type: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  duration: number | null;
  createdAt: Date;
}
