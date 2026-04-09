import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Locale = "ru" | "en";

interface DictEntry {
  [key: string]: string | DictEntry;
}

const ru: DictEntry = {
  appName: "Изучение Хангыль",
  nav: {
    home: "Главная",
    hangul: "Хангыль",
    words: "Слова",
    syllables: "Слоги",
    progress: "Прогресс",
    grammar: "Грамматика",
  },
  hero: {
    title: "Изучайте корейский язык",
    subtitle:
      "Освойте хангыль и выучите самые популярные корейские слова с помощью интерактивных упражнений",
  },
  home: {
    cards: {
      hangul: {
        title: "Изучение Хангыль",
        subtitle: "Основы письменности",
      },
      words: {
        title: "100 популярных слов",
        subtitle: "Самая важная лексика",
      },
      syllables: {
        title: "500 популярных слогов",
        subtitle: "Комбинации для чтения",
      },
      grammar: {
        title: "Грамматика",
        subtitle: "Построение предложений",
      },
    },
    modes: {
      choice: "Режим выбора",
      input: "Режим ввода",
    },
    about: {
      title: "Ваш путь к корейскому языку",
      p1: "HangeulMaster — бесплатное приложение для изучения корейской письменности и базовой лексики. Осваивайте хангыль, запоминайте 100 самых популярных слов, тренируйте чтение 500 слогов и изучайте грамматику через интерактивные упражнения: викторины с выбором ответа и режим ввода по памяти.",
      p2: "Занимайтесь по 5-10 минут в день — прогресс сохраняется автоматически. Создайте аккаунт, чтобы синхронизировать результаты между устройствами. Приложение работает и без интернета — все данные хранятся на вашем устройстве.",
    },
    section: {
      introHeading: "Изучение Хангыль и 100 популярных слов",
      paragraph1:
        "Хангыль — корейская фонетическая азбука, созданная в XV веке при короле Седжоне как простой и логичный инструмент обучения. В отличие от иероглифических систем, каждая буква непосредственно связана со звуком, а слоги формируются из блоков начальной, гласной и финальной позиции (초성, 중성, 종성). Такой подход снижает когнитивную нагрузку: вместо запоминания тысяч символов вы усваиваете небольшой структурированный набор элементов и комбинируете их. Наш инструмент помогает выстроить естественный цикл: визуальное распознавание, активный набор, проверка воспроизведения и закрепление через мини‑квизы. Постепенно вы переходите от механического распознавания к автоматическому чтению и воспроизведению.",
      paragraph2:
        "Вместе с алфавитом мы предлагаем целевой список из 100 наиболее частотных слов — оптимальный старт для бытового словаря. Каждое слово сопровождается русской транскрипцией и постепенно вводится в упражнения: множественный выбор, ввод по памяти, ассоциативные повторы. Повторяемость рассчитывается так, чтобы минимизировать забывание (эффект кривой Эббингауза), а адаптивный алгоритм чаще возвращает элементы, где у вас ошибки. Используя этот поток, вы достигаете устойчивого базового чтения и понимания: умеете складывать слоги, быстро узнаёте паттерны 받침 (финальных согласных) и чувствуете ритм языка.",
      paragraph3:
        "Рекомендуем проходить короткие сессии по 5–10 минут несколько раз в день: быстрый прогрев (распознавание слогов), активный ввод, затем повтор слов. Уже после первых 2–3 дней появится ‘мускульная память’ на раскладку слогов, а через неделю вы уверенно будете читать простые надписи. Добавляйте собственные ассоциации и проговаривайте вслух — слухо‑речевая петля ускоряет закрепление. Главное — регулярность и многоканальность: зрение, ввод, аудиальное проговаривание. Этот инструмент экономит время на организацию материалов и даёт концентрированную практику — вы просто заходите и тренируетесь. Начните сейчас и сформируйте фундамент для дальнейшей грамматики и живого общения.",
    },
  },
  syllables: {
    heading: "{count} популярных слогов",
    quiz: "Викторина",
    input: "Ввод ответа",
    quizDesc:
      "Выберите правильную романизацию (латиницу) для показанного слога.",
    inputDesc: "Введите романизацию для отображаемого слога.",
    description:
      "Расширенный набор для тренировки чтения и распознавания: базовые 500 часто встречающихся слогов плюс дополнительные сочетания для охвата до ~90% текстов.",
    quizButton: "Начать викторину",
    inputButton: "Тренировать ввод",
    searchPlaceholder: "Поиск слога...",
    showMore: "Показать ещё",
    noResults: "Нет результатов",
    modes: "Режимы изучения",
    aboutSyllables: "О корейских слогах",
    aboutDescription:
      "Коллекция из 500 наиболее употребляемых слогов корейского языка, которые составляют основу чтения текстов.",
    aboutDetails:
      "Изучение этих слогов поможет вам читать около 90% корейских текстов и понимать структуру языка.",
    totalInCollection: "всего слогов",
    yourProgress: "ваш прогресс",
  },
  hangul: {
    heading: "Основные согласные и гласные",
    consonants: "Согласные",
    vowels: "Гласные",
    extraConsonants: "Удвоенные согласные",
    extraVowels: "Сложные гласные и дифтонги",
    modes: "Режимы изучения",
    quiz: "Викторина",
    input: "Ввод ответа",
    quickOverview: "Быстрый обзор",
    consonantsShort: "Согласные:",
    vowelsShort: "Гласные:",
    learned: "Изучено:",
    alphabetInfo: "О корейском алфавите",
    alphabetDescription:
      "Хангыль состоит из 40 основных букв, объединённых в логические группы по принципу артикуляции.",
    basicConsonants: "Базовые согласные",
    fortisConsonants: "Сильные согласные",
    simpleVowels: "Простые гласные",
    complexVowels: "Сложные гласные",
    yourProgress: "Ваш прогресс",
    totalLetters: "всего букв",
    groups: {
      basicConsonants: "Базовые согласные",
      fortisConsonants: "Удвоенные (напряжённые) согласные",
      simpleVowels: "Простые гласные",
      complexVowels: "Сложные гласные и дифтонги",
    },
  },
  quizModal: {
    title: "Викторина",
    confirmExitTitle: "Закончить обучение?",
    confirmExitDesc: "Текущий прогресс викторины не будет сохранён. Выйти?",
    confirmExitStay: "Продолжить",
    confirmExitLeave: "Выйти",
    type: {
      hangul: "Хангыль",
      words: "Корейские слова",
      syllables: "Слоги",
    },
    question: {
      hangul: "Как читается эта буква?",
      words: "Как переводится это слово?",
      syllables: "Как читается этот слог?",
    },
    progress: "Вопрос {n} из {total}",
    correct: "Правильных ответов:",
    incorrect: "Неправильных:",
    finished: "Викторина завершена!",
    accuracy: "Точность:",
    restart: "Начать заново",
    finish: "Завершить",
    nextQuestion: "Далее",
    toastTitle: "Викторина завершена!",
    toastDesc: "Вы правильно ответили на {score} из {total} вопросов.",
    toastErrorTitle: "Ошибка",
    toastErrorDesc: "Не удалось сохранить результаты викторины.",
    answerVariants: "Варианты ответа",
    learningMode: "Обучающий режим",
    showTranscription: "Показать транскрипцию после ответа",
    hideTranscription: "Скрывать транскрипцию",
    transcription: "Транскрипция:",
    transcriptionMode: "Показ подсказки",
    transcriptionModeAlways: "всегда",
    transcriptionModeIncorrect: "если ошибка",
  },
  inputModal: {
    title: "Режим ввода",
    type: {
      hangul: "Хангыль",
      words: "Корейские слова",
      syllables: "Слоги",
    },
    prompt: {
      hangul: "Как читается эта буква?",
      words: "Как переводится это слово?",
      syllables: "Введите романизацию слога",
    },
    placeholder: {
      hangul: "Введите транскрипцию...",
      words: "Введите перевод...",
      syllables: "Введите романизацию...",
    },
    hintButton: "Показать подсказку",
    hint: {
      consonant: "Тип: согласная",
      vowel: "Тип: гласная",
      category: "Категория: {category}, Транскрипция: {transcription}",
      syllable: "Романизация: {roman}",
      syllableRu: "Транслитерация: {roman}",
    },
    skip: "Пропустить",
    check: "Проверить",
    correct: "Правильно!",
    incorrect: "Неправильно. Правильный ответ: {answer}",
    progress:
      "Вопрос {n} из {total} • Правильных: {score} • Всего отвечено: {answered}",
    progressSimple: "Вопрос {n} из {total}",
    progressWithScore: "Вопрос {n} из {total} • Правильных: {score}",
    toastTitle: "Занятие завершено!",
    toastDesc: "Вы правильно ответили на {score} из {total} вопросов.",
    toastErrorTitle: "Ошибка",
    toastErrorDesc: "Не удалось сохранить результаты занятия.",
    validation: {
      empty: "Введите ответ",
      tooShort: "Слишком коротко",
    },
  },
  wordsPage: {
    heading: "100 популярных слов",
    allCategories: "Все категории",
    searchPlaceholder: "Поиск слов...",
    loadMore: "Загрузить ещё слова",
    modes: "Режимы изучения",
    quiz: "Викторина",
    input: "Ввод ответа",
    stats: "Статистика слов",
    total: "Всего слов:",
    learned: "Изучено:",
    remaining: "Осталось:",
    progress: "Прогресс",
    aboutWords: "О 100 популярных словах",
    aboutDescription:
      "Эта коллекция содержит наиболее часто используемые слова корейского языка, покрывающие примерно 50% повседневной речи.",
    aboutDetails:
      "Изучение этих слов поможет вам понимать базовые тексты и участвовать в простых разговорах.",
    totalInCollection: "всего слов",
    yourProgress: "ваш прогресс",
  },
  learningModal: {
    title: "Изучение слов",
    subtitle: "Изучите слова перед викториной",
    memorized: "Запомнил",
    remembered: "Запомнил",
    finish: "Завершить",
    startQuiz: "Викторина",
    close: "Закрыть",
    progress: "Слово {current} из {total}",
    confirmExitTitle: "Закончить изучение?",
    confirmExitDesc: "Текущий прогресс изучения не будет сохранён. Выйти?",
    confirmExitStay: "Продолжить",
    confirmExitLeave: "Выйти",
    completed: {
      title: "Изучение завершено!",
      description: "Вы изучили {count} слов. Теперь можете пройти викторину.",
    },
  },
  progressPage: {
    heading: "Ваш прогресс в изучении",
    totalScore: "Общий счёт",
    totalScoreDesc: "Включая достижения",
    streak: "Дней подряд",
    streakDesc: "дней изучения",
    accuracy: "Точность",
    accuracyDesc: "правильных ответов",
    sessions: "Занятий",
    sessionsDesc: "всего занятий",
    hangulProgress: "Прогресс изучения Хангыль",
    basicConsonants: "Базовые согласные",
    fortisConsonants: "Сильные согласные",
    simpleVowels: "Простые гласные",
    complexVowels: "Сложные гласные",
    overallHangul: "Общий прогресс хангыль",
    wordsProgress: "Прогресс изучения слов",
    basicWords: "Базовые слова",
    dailyWords: "Повседневные слова",
    overallWords: "Общий прогресс слов",
    recentActivity: "Недавняя активность",
    noSessions: "Пока нет записей о занятиях",
    startLearning: "Начните изучение, чтобы увидеть свой прогресс здесь",
    result: "Результат",
    fallbackRecent: "Недавно",
    session: {
      hangul_quiz: "Викторина по хангыль",
      hangul_input: "Ввод хангыль",
      words_quiz: "Викторина по словам",
      words_input: "Ввод слов",
      syllables_quiz: "Викторина по слогам",
      syllables_input: "Ввод слогов",
      default: "Занятие",
    },
    secureBadgeTitle: "Шифрованное сохранение активно",
    localBadgeTitle: "Прогресс сохраняется локально",
    localMode: "Локально",
    syllablesProgress: "Прогресс изучения слогов",
    overallSyllables: "Общий прогресс слогов",
    syllablesStages: {
      stage1: "Этап 1 (0–100)",
      stage2: "Этап 2 (100–300)",
      stage3: "Этап 3 (300–500)",
    },
    syllablesTooltipTitle: "Как начисляется прогресс",
    syllablesTooltipDesc:
      "За каждые 10 правильных ответов в квизе по слогам засчитывается 1 слог. Прогресс распределён по этапам для визуального контроля.",
    modules: {
      syllables: "Прогресс изучения слогов",
      words: "Прогресс изучения слов", 
      hangul: "Прогресс изучения букв",
    },
    moduleProgress: {
      studyProgress: "Прогресс изучения",
      correctAnswers: "правильных ответов",
      quizzes: "Викторины",
      input: "Ввод",
      starts: "Запуски:",
      completed: "Пройдено:",
      perfect: "Идеально:",
      accuracy: "Корректность:",
    },
  },
  grammar: {
    heading: "Грамматика и построение предложений",
    description:
      "Учитесь строить предложения по-корейски, собирая слова-кирпичики в правильном порядке. Сначала изучите примеры, затем пройдите викторину на 100%.",
    exercises: "упражнений",
    progress: "Викторина: {n} из {total}",
    learnProgress: "Изучение: {n} из {total}",
    translate: "Переведите на корейский",
    tapToAdd: "Нажмите на слова, чтобы составить предложение",
    check: "Проверить",
    correct: "Правильно!",
    incorrect: "Неправильно",
    correctAnswer: "Правильный ответ",
    next: "Далее",
    seeResults: "Результаты",
    finished: "Урок завершён!",
    finishedPerfect: "Идеально! Урок пройден!",
    scoreResult: "Правильных ответов: {score} из {total}",
    accuracy: "Точность",
    restart: "Повторить",
    finish: "Завершить",
    complete: "Урок пройден",
    retryQuiz: "Повторить викторину",
    restartWithLesson: "Пройти урок заново",
    needPerfect: "Для прохождения нужно ответить на все вопросы правильно. Попробуйте ещё раз!",
    rule: "Правило",
    showRule: "Показать правило",
    hideRule: "Скрыть правило",
    showExplanation: "Пояснение",
    startQuiz: "Начать викторину",
    learnPhase: "Изучение",
    quizPhase: "Викторина",
    learnNext: "Следующий пример",
    learnMeaning: "Значение",
    learnKorean: "По-корейски",
    learnTranscription: "Читается как",
    learnBreakdown: "Разбор по словам",
    confirmExitTitle: "Закончить урок?",
    confirmExitDesc: "Текущий прогресс урока не будет сохранён. Выйти?",
    confirmExitStay: "Продолжить",
    confirmExitLeave: "Выйти",
    progressTitle: "Прогресс грамматики",
    lessonsCompleted: "Пройдено уроков: {done} из {total}",
  },
  notFound: {
    title: "404 Страница не найдена",
    hint: "Вы забыли добавить страницу в роутер?",
  },
  lang: { switch: "EN" },
  settings: {
    title: "Настройки изучения",
    description: "Управляйте режимами изучения и подсказками.",
    buttonTitle: "Настройки изучения",
    buttonSr: "Открыть настройки изучения",
    learningMode: {
      title: "Изучение перед викториной",
      description:
        "Включить фазу изучения слов перед началом викторины. Позволяет просмотреть и запомнить слова.",
    },
    pronunciationHints: {
      title: "Подсказки по произношению",
      description:
        "Показывать, в каких позициях используется каждая буква в двойной транскрипции.",
    },
  },
  achievements: {
    title: "Достижения",
    points: "Очки достижений",
    totalPoints: "Всего очков",
    unlockedCount: "Разблокировано",
    categories: {
      all: "Все",
      first_steps: "Первые шаги",
      quiz_master: "Мастер викторин",
      input_expert: "Эксперт ввода",
      perfectionist: "Перфекционист",
      marathon: "Марафон",
      specialist: "Специалист",
      milestone: "Веха"
    },
    rarity: {
      common: "Обычное",
      rare: "Редкое",
      epic: "Эпическое",
      legendary: "Легендарное"
    },
    status: {
      unlocked: "Разблокировано",
      locked: "Заблокировано"
    },
    notification: {
      title: "Достижение разблокировано!",
      close: "Закрыть"
    },
    filters: {
      showAll: "Все",
      showUnlockedOnly: "Только разблокированные"
    },
    messages: {
      noUnlockedInCategory: "В этой категории пока нет разблокированных достижений",
      noneInCategory: "В этой категории нет достижений"
    },
    stats: {
      unlocked: "Разблокировано",
      progress: "Прогресс",
      total: "Всего",
      overallProgress: "Общий прогресс",
      pointsLabel: "очков"
    },
    list: {
      // Первые шаги
      first_quiz: {
        title: "Первая викторина",
        description: "Пройдите свою первую викторину"
      },
      first_input: {
        title: "Первый ввод",
        description: "Завершите свою первую сессию ввода"
      },
      first_perfect: {
        title: "Идеальное начало",
        description: "Получите 100% правильных ответов в любой сессии"
      },
      hundred_points: {
        title: "Первая сотня",
        description: "Наберите 100 очков"
      },
      explorer: {
        title: "Исследователь",
        description: "Попробуйте все типы сессий (викторины и ввод для всех модулей)"
      },
      
      // Мастер викторин
      quiz_enthusiast: {
        title: "Любитель викторин",
        description: "Запустите 10 викторин"
      },
      quiz_veteran: {
        title: "Ветеран викторин",
        description: "Завершите 25 викторин"
      },
      quiz_master: {
        title: "Мастер викторин",
        description: "Завершите 100 викторин"
      },
      quiz_legend: {
        title: "Легенда викторин",
        description: "Завершите 500 викторин"
      },
      quiz_accuracy: {
        title: "Точность викторин",
        description: "Достигните 85% точности в викторинах при 50+ ответах"
      },
      
      // Эксперт ввода
      input_enthusiast: {
        title: "Любитель ввода",
        description: "Завершите 10 сессий ввода"
      },
      input_master: {
        title: "Мастер ввода",
        description: "Завершите 50 сессий ввода"
      },
      typing_legend: {
        title: "Легенда набора",
        description: "Завершите 200 сессий ввода"
      },
      input_accuracy: {
        title: "Точность ввода",
        description: "Достигните 90% точности в сессиях ввода при 50+ ответах"
      },
      
      // Перфекционист
      perfect_five: {
        title: "Пять идеальных",
        description: "Получите 5 идеальных результатов"
      },
      perfect_ten: {
        title: "Десять идеальных",
        description: "Получите 10 идеальных результатов"
      },
      perfectionist: {
        title: "Перфекционист",
        description: "Получите 25 идеальных результатов"
      },
      accuracy_master: {
        title: "Мастер точности",
        description: "Достигните 90% точности при 100+ ответах"
      },
      hangul_perfectionist: {
        title: "Перфекционист хангыля",
        description: "Получите 10 идеальных результатов по хангылю"
      },
      
      // Марафон
      thousand_answers: {
        title: "Тысяча ответов",
        description: "Дайте 1000 правильных ответов"
      },
      five_thousand_answers: {
        title: "Пять тысяч ответов",
        description: "Дайте 5000 правильных ответов"
      },
      ten_thousand_answers: {
        title: "Десять тысяч ответов",
        description: "Дайте 10000 правильных ответов"
      },
      quiz_input_master: {
        title: "Мастер викторин и ввода",
        description: "Завершите по 20 викторин и сессий ввода"
      },
      dedication: {
        title: "Преданность",
        description: "Завершите 50 сессий любого типа"
      },
      
      // Специалист
      hangul_specialist: {
        title: "Специалист хангыля",
        description: "Дайте 500 правильных ответов по хангылю"
      },
      syllables_specialist: {
        title: "Специалист слогов",
        description: "Дайте 500 правильных ответов по слогам"
      },
      words_specialist: {
        title: "Специалист слов",
        description: "Дайте 500 правильных ответов по словам"
      },
      balanced_learner: {
        title: "Сбалансированный ученик",
        description: "Дайте по 100 правильных ответов в каждом модуле"
      },
      
      // Веха
      thousand_points: {
        title: "Тысяча очков",
        description: "Наберите 1000 очков"
      },
      five_thousand_points: {
        title: "Пять тысяч очков",
        description: "Наберите 5000 очков"
      },
      ten_thousand_points: {
        title: "Десять тысяч очков",
        description: "Наберите 10000 очков"
      },
      week_streak: {
        title: "Недельный стрик",
        description: "Занимайтесь 7 дней подряд"
      }
    }
  },
  auth: {
    title: "Аккаунт",
    description: "Создайте аккаунт для синхронизации прогресса между устройствами или войдите с помощью секретной фразы.",
    register: "Создать аккаунт",
    registerSuccess: "Аккаунт создан",
    login: "Войти",
    logout: "Выйти",
    seedPhrase: "Секретная фраза",
    seedWarning: "Запишите эту фразу и храните в надёжном месте! Она нужна для входа в аккаунт. Восстановить её невозможно.",
    savedCheckbox: "Я сохранил(а) свою секретную фразу",
    continue: "Продолжить",
    enterSeed: "Введите вашу секретную фразу из 12 слов:",
    seedPlaceholder: "word1 word2 word3 ...",
    invalidSeed: "Неверная секретная фраза",
    error: "Произошла ошибка. Попробуйте позже.",
    loading: "Загрузка...",
    back: "Назад",
    username: "Имя пользователя",
    guest: "Гость",
  },
};

const en: DictEntry = {
  appName: "Learn Hangul",
  nav: {
    home: "Home",
    hangul: "Hangul",
    words: "Words",
    syllables: "Syllables",
    progress: "Progress",
    grammar: "Grammar",
  },
  hero: {
    title: "Learn Korean",
    subtitle:
      "Master Hangul and high‑frequency Korean words with interactive drills",
  },
  home: {
    cards: {
      hangul: {
        title: "Hangul Study",
        subtitle: "Writing system basics",
      },
      words: {
        title: "100 common words",
        subtitle: "Essential core vocabulary",
      },
      syllables: {
        title: "500 common syllables",
        subtitle: "Reading combinations",
      },
      grammar: {
        title: "Grammar",
        subtitle: "Sentence building",
      },
    },
    modes: {
      choice: "Choice Mode",
      input: "Input Mode",
    },
    about: {
      title: "Your path to Korean",
      p1: "HangeulMaster is a free app for learning Korean writing and essential vocabulary. Master Hangul, memorize the 100 most common words, practice reading 500 syllables, and study grammar through interactive exercises: multiple-choice quizzes and typed recall mode.",
      p2: "Study just 5-10 minutes a day — your progress is saved automatically. Create an account to sync your results across devices. The app works offline too — all data is stored on your device.",
    },
    section: {
      introHeading: "Learning Hangul & 100 core words",
      paragraph1:
        "Hangul is the Korean phonetic alphabet created in the 15th century under King Sejong as a simple, logical literacy tool. Unlike logographic systems each letter maps directly to a sound; syllables are built as blocks of initial, medial and final (초성, 중성, 종성). This drastically lowers cognitive load: instead of memorising thousands of symbols you internalise a compact structured set and recombine it. Our tool reinforces a natural loop: visual recognition, active typing, recall checking and mini‑quizzes. Gradually you shift from deliberate decoding to automatic reading and production.",
      paragraph2:
        "Alongside the alphabet we provide a focused list of 100 high‑frequency words — an optimal starter micro‑lexicon. Each item is surfaced with transcription and fed into exercises: multiple choice, typed recall, associative spaced exposure. Repetition spacing minimises forgetting (Ebbinghaus curve) while an adaptive algorithm resurfaces weak items. Following this flow you build stable early literacy: assembling syllables, spotting 받침 (final consonant) patterns and feeling the rhythm of the language.",
      paragraph3:
        "Do short 5–10 minute sessions several times daily: quick warm‑up (syllable recognition), active typing, then word review. After 2–3 days ‘muscle memory’ for block layout appears; after a week you comfortably read simple signage. Add personal associations and read aloud — the audio‑motor loop accelerates consolidation. The key is regular, multi‑channel input: visual, motor, auditory. This tool removes setup friction and delivers concentrated practice — you just enter and train. Start now and lay the foundation for grammar and real conversation.",
    },
  },
  syllables: {
    heading: "{count} common syllables",
    quiz: "Quiz",
    input: "Input Answer",
    quizDesc: "Choose the correct romanisation for the shown block.",
    inputDesc: "Type the romanisation for the shown block.",
    description:
      "Extended set for reading & recognition practice: core ~500 frequent syllable blocks plus extra combinations covering up to ~90% of texts.",
    quizButton: "Start Quiz",
    inputButton: "Input Practice",
    searchPlaceholder: "Search syllable...",
    showMore: "Show more",
    noResults: "No results",
    modes: "Study Modes",
    aboutSyllables: "About Korean Syllables",
    aboutDescription:
      "Collection of 500 most commonly used Korean syllables that form the foundation of text reading.",
    aboutDetails:
      "Learning these syllables will help you read about 90% of Korean texts and understand the language structure.",
    totalInCollection: "total syllables",
    yourProgress: "your progress",
  },
  hangul: {
    heading: "Core consonants & vowels",
    consonants: "Consonants",
    vowels: "Vowels",
    extraConsonants: "Double (fortis) consonants",
    extraVowels: "Complex vowels & diphthongs",
    modes: "Study Modes",
    quiz: "Quiz",
    input: "Input Answer",
    quickOverview: "Quick overview",
    consonantsShort: "Consonants:",
    vowelsShort: "Vowels:",
    learned: "Learned:",
    alphabetInfo: "About Korean Alphabet",
    alphabetDescription:
      "Hangul consists of 40 basic letters organized into logical groups based on articulation principles.",
    basicConsonants: "Basic consonants",
    fortisConsonants: "Fortis consonants",
    simpleVowels: "Simple vowels",
    complexVowels: "Complex vowels",
    yourProgress: "Your progress",
    totalLetters: "total letters",
    groups: {
      basicConsonants: "Basic consonants",
      fortisConsonants: "Double (fortis) consonants",
      simpleVowels: "Simple vowels",
      complexVowels: "Complex vowels & diphthongs",
    },
  },
  quizModal: {
    title: "Quiz",
    confirmExitTitle: "End session?",
    confirmExitDesc: "Current quiz progress will be lost. Exit?",
    confirmExitStay: "Continue",
    confirmExitLeave: "Exit",
    type: { hangul: "Hangul", words: "Korean Words", syllables: "Syllables" },
    question: {
      hangul: "How is this letter read?",
      words: "What is the translation?",
      syllables: "How is this block read?",
    },
    progress: "Question {n} of {total}",
    correct: "Correct:",
    incorrect: "Incorrect:",
    finished: "Quiz finished!",
    accuracy: "Accuracy:",
    restart: "Restart",
    finish: "Finish",
    nextQuestion: "Next",
    toastTitle: "Quiz finished!",
    toastDesc: "You answered {score} of {total} correctly.",
    toastErrorTitle: "Error",
    toastErrorDesc: "Failed to save quiz results.",
    answerVariants: "Answer choices",
    learningMode: "Learning mode",
    showTranscription: "Show transcription after answer",
    hideTranscription: "Hide transcription",
    transcription: "Transcription:",
    transcriptionMode: "Reveal mode",
    transcriptionModeAlways: "always",
    transcriptionModeIncorrect: "if wrong",
  },
  inputModal: {
    title: "Input Mode",
    type: { hangul: "Hangul", words: "Korean Words", syllables: "Syllables" },
    prompt: {
      hangul: "How is this letter read?",
      words: "What is the translation?",
      syllables: "Type the syllable romanisation",
    },
    placeholder: {
      hangul: "Type transcription...",
      words: "Type translation...",
      syllables: "Type romanisation...",
    },
    hintButton: "Show hint",
    hint: {
      consonant: "Type: consonant",
      vowel: "Type: vowel",
      category: "Category: {category}, Transcription: {transcription}",
      syllable: "Romanisation: {roman}",
      syllableRu: "Transliteration: {roman}",
    },
    skip: "Skip",
    check: "Check",
    correct: "Correct!",
    incorrect: "Incorrect. Correct answer: {answer}",
    progress:
      "Question {n} of {total} • Correct: {score} • Answered: {answered}",
    progressSimple: "Question {n} of {total}",
    progressWithScore: "Question {n} of {total} • Correct: {score}",
    toastTitle: "Session finished!",
    toastDesc: "You answered {score} of {total} correctly.",
    toastErrorTitle: "Error",
    toastErrorDesc: "Failed to save session results.",
    validation: {
      empty: "Enter an answer",
      tooShort: "Too short",
    },
  },
  wordsPage: {
    heading: "100 common words",
    allCategories: "All categories",
    searchPlaceholder: "Search words...",
    loadMore: "Load more words",
    modes: "Study Modes",
    quiz: "Quiz",
    input: "Input Answer",
    stats: "Word Statistics",
    total: "Total words:",
    learned: "Learned:",
    remaining: "Remaining:",
    progress: "Progress",
    aboutWords: "About 100 popular words",
    aboutDescription:
      "This collection contains the most frequently used words in Korean, covering approximately 50% of everyday speech.",
    aboutDetails:
      "Learning these words will help you understand basic texts and participate in simple conversations.",
    totalInCollection: "total words",
    yourProgress: "your progress",
  },
  learningModal: {
    title: "Learning Words",
    subtitle: "Study words before taking the quiz",
    memorized: "Memorized",
    remembered: "Memorized",
    finish: "Finish",
    startQuiz: "Start Quiz",
    close: "Close",
    progress: "Word {current} of {total}",
    confirmExitTitle: "Finish learning?",
    confirmExitDesc: "Current learning progress will not be saved. Exit?",
    confirmExitStay: "Continue",
    confirmExitLeave: "Exit",
    completed: {
      title: "Learning complete!",
      description: "You studied {count} words. You can now take a quiz.",
    },
  },
  progressPage: {
    heading: "Your learning progress",
    totalScore: "Total score",
    totalScoreDesc: "including achievements",
    streak: "Day streak",
    streakDesc: "days studying",
    accuracy: "Accuracy",
    accuracyDesc: "correct answers",
    sessions: "Sessions",
    sessionsDesc: "total sessions",
    hangulProgress: "Hangul progress",
    basicConsonants: "Basic consonants",
    fortisConsonants: "Fortis consonants",
    simpleVowels: "Simple vowels",
    complexVowels: "Complex vowels",
    overallHangul: "Overall Hangul progress",
    wordsProgress: "Word progress",
    basicWords: "Basic words",
    dailyWords: "Daily words",
    overallWords: "Overall word progress",
    recentActivity: "Recent activity",
    noSessions: "No sessions yet",
    startLearning: "Start learning to see progress here",
    result: "Result",
    fallbackRecent: "Recently",
    session: {
      hangul_quiz: "Hangul quiz",
      hangul_input: "Hangul input",
      words_quiz: "Word quiz",
      words_input: "Word input",
      syllables_quiz: "Syllable quiz",
      syllables_input: "Syllable input",
      default: "Session",
    },
    secureBadgeTitle: "Encrypted storage active",
    localBadgeTitle: "Progress saved locally",
    localMode: "Local",
    syllablesProgress: "Syllable study progress",
    overallSyllables: "Overall syllable progress",
    syllablesStages: {
      stage1: "Stage 1 (0–100)",
      stage2: "Stage 2 (100–300)",
      stage3: "Stage 3 (300–500)",
    },
    syllablesTooltipTitle: "How progress is counted",
    syllablesTooltipDesc:
      "Every 10 correct answers in a syllable quiz counts as 1 syllable. Stages help visualise long‑term progress.",
    modules: {
      syllables: "Syllable study progress",
      words: "Word study progress",
      hangul: "Letter study progress",
    },
    moduleProgress: {
      studyProgress: "Study progress",
      correctAnswers: "correct answers",
      quizzes: "Quizzes",
      input: "Input",
      starts: "Starts:",
      completed: "Completed:",
      perfect: "Perfect:",
      accuracy: "Accuracy:",
    },
  },
  grammar: {
    heading: "Grammar & Sentence Building",
    description:
      "Learn to build Korean sentences by arranging word bricks in the correct order. Study examples first, then pass the quiz with 100% to unlock the next lesson.",
    exercises: "exercises",
    progress: "Quiz: {n} of {total}",
    learnProgress: "Study: {n} of {total}",
    translate: "Translate into Korean",
    tapToAdd: "Tap words to build a sentence",
    check: "Check",
    correct: "Correct!",
    incorrect: "Incorrect",
    correctAnswer: "Correct answer",
    next: "Next",
    seeResults: "See results",
    finished: "Lesson complete!",
    finishedPerfect: "Perfect! Lesson passed!",
    scoreResult: "Correct answers: {score} of {total}",
    accuracy: "Accuracy",
    restart: "Retry",
    finish: "Finish",
    complete: "Lesson passed",
    retryQuiz: "Retry quiz",
    restartWithLesson: "Restart with lesson",
    needPerfect: "You need to answer all questions correctly to pass. Try again!",
    rule: "Rule",
    showRule: "Show rule",
    hideRule: "Hide rule",
    showExplanation: "Explanation",
    startQuiz: "Start quiz",
    learnPhase: "Study",
    quizPhase: "Quiz",
    learnNext: "Next example",
    learnMeaning: "Meaning",
    learnKorean: "In Korean",
    learnTranscription: "Pronounced as",
    learnBreakdown: "Word breakdown",
    confirmExitTitle: "End lesson?",
    confirmExitDesc: "Current lesson progress will not be saved. Exit?",
    confirmExitStay: "Continue",
    confirmExitLeave: "Exit",
    progressTitle: "Grammar Progress",
    lessonsCompleted: "Lessons completed: {done} of {total}",
  },
  notFound: {
    title: "404 Page Not Found",
    hint: "Did you forget to add the page to the router?",
  },
  lang: { switch: "RU" },
  settings: {
    title: "Study settings",
    description: "Manage learning modes and helper hints.",
    buttonTitle: "Study settings",
    buttonSr: "Open study settings",
    learningMode: {
      title: "Learning before quiz",
      description:
        "Enable learning phase before starting quiz. Allows you to review and memorize words first.",
    },
    pronunciationHints: {
      title: "Pronunciation hints",
      description:
        "Show when each consonant variant is used in split transcriptions.",
    },
  },
  achievements: {
    title: "Achievements",
    points: "Achievement Points",
    totalPoints: "Total Points",
    unlockedCount: "Unlocked",
    categories: {
      all: "All",
      first_steps: "First Steps",
      quiz_master: "Quiz Master",
      input_expert: "Input Expert",
      perfectionist: "Perfectionist",
      marathon: "Marathon",
      specialist: "Specialist",
      milestone: "Milestone"
    },
    rarity: {
      common: "Common",
      rare: "Rare",
      epic: "Epic",
      legendary: "Legendary"
    },
    status: {
      unlocked: "Unlocked",
      locked: "Locked"
    },
    notification: {
      title: "Achievement Unlocked!",
      close: "Close"
    },
    filters: {
      showAll: "All",
      showUnlockedOnly: "Unlocked Only"
    },
    messages: {
      noUnlockedInCategory: "No unlocked achievements in this category yet",
      noneInCategory: "No achievements in this category"
    },
    stats: {
      unlocked: "Unlocked",
      progress: "Progress",
      total: "Total",
      overallProgress: "Overall Progress",
      pointsLabel: "points"
    },
    list: {
      // First Steps
      first_quiz: {
        title: "First Quiz",
        description: "Complete your first quiz"
      },
      first_input: {
        title: "First Input",
        description: "Complete your first input session"
      },
      first_perfect: {
        title: "Perfect Start",
        description: "Get 100% correct answers in any session"
      },
      hundred_points: {
        title: "First Hundred",
        description: "Score 100 points"
      },
      explorer: {
        title: "Explorer",
        description: "Try all session types (quiz and input for all modules)"
      },
      
      // Quiz Master
      quiz_enthusiast: {
        title: "Quiz Enthusiast",
        description: "Start 10 quizzes"
      },
      quiz_veteran: {
        title: "Quiz Veteran",
        description: "Complete 25 quizzes"
      },
      quiz_master: {
        title: "Quiz Master",
        description: "Complete 100 quizzes"
      },
      quiz_legend: {
        title: "Quiz Legend",
        description: "Complete 500 quizzes"
      },
      quiz_accuracy: {
        title: "Quiz Accuracy",
        description: "Achieve 85% accuracy in quizzes with 50+ answers"
      },
      
      // Input Expert
      input_enthusiast: {
        title: "Input Enthusiast",
        description: "Complete 10 input sessions"
      },
      input_master: {
        title: "Input Master",
        description: "Complete 50 input sessions"
      },
      typing_legend: {
        title: "Typing Legend",
        description: "Complete 200 input sessions"
      },
      input_accuracy: {
        title: "Input Accuracy",
        description: "Achieve 90% accuracy in input sessions with 50+ answers"
      },
      
      // Perfectionist
      perfect_five: {
        title: "Five Perfect",
        description: "Get 5 perfect results"
      },
      perfect_ten: {
        title: "Ten Perfect",
        description: "Get 10 perfect results"
      },
      perfectionist: {
        title: "Perfectionist",
        description: "Get 25 perfect results"
      },
      accuracy_master: {
        title: "Accuracy Master",
        description: "Achieve 90% accuracy with 100+ answers"
      },
      hangul_perfectionist: {
        title: "Hangul Perfectionist",
        description: "Get 10 perfect results in Hangul"
      },
      
      // Marathon
      thousand_answers: {
        title: "Thousand Answers",
        description: "Give 1000 correct answers"
      },
      five_thousand_answers: {
        title: "Five Thousand Answers",
        description: "Give 5000 correct answers"
      },
      ten_thousand_answers: {
        title: "Ten Thousand Answers",
        description: "Give 10000 correct answers"
      },
      quiz_input_master: {
        title: "Quiz & Input Master",
        description: "Complete 20 quizzes and 20 input sessions"
      },
      dedication: {
        title: "Dedication",
        description: "Complete 50 sessions of any type"
      },
      
      // Specialist
      hangul_specialist: {
        title: "Hangul Specialist",
        description: "Give 500 correct answers in Hangul"
      },
      syllables_specialist: {
        title: "Syllables Specialist",
        description: "Give 500 correct answers in syllables"
      },
      words_specialist: {
        title: "Words Specialist",
        description: "Give 500 correct answers in words"
      },
      balanced_learner: {
        title: "Balanced Learner",
        description: "Give 100 correct answers in each module"
      },
      
      // Milestone
      thousand_points: {
        title: "Thousand Points",
        description: "Score 1000 points"
      },
      five_thousand_points: {
        title: "Five Thousand Points",
        description: "Score 5000 points"
      },
      ten_thousand_points: {
        title: "Ten Thousand Points",
        description: "Score 10000 points"
      },
      week_streak: {
        title: "Week Streak",
        description: "Study for 7 consecutive days"
      }
    }
  },
  auth: {
    title: "Account",
    description: "Create an account to sync your progress across devices, or log in with your seed phrase.",
    register: "Create Account",
    registerSuccess: "Account Created",
    login: "Log In",
    logout: "Log Out",
    seedPhrase: "Seed Phrase",
    seedWarning: "Write down this phrase and keep it safe! You need it to log in to your account. It cannot be recovered.",
    savedCheckbox: "I have saved my seed phrase",
    continue: "Continue",
    enterSeed: "Enter your 12-word seed phrase:",
    seedPlaceholder: "word1 word2 word3 ...",
    invalidSeed: "Invalid seed phrase",
    error: "An error occurred. Please try again later.",
    loading: "Loading...",
    back: "Back",
    username: "Username",
    guest: "Guest",
  },
};

const dict: Record<Locale, DictEntry> = { ru, en };

interface I18nContextValue {
  locale: Locale;
  t: (path: string, vars?: Record<string, any>) => string;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{
  initial?: Locale;
  children: React.ReactNode;
}> = ({ initial = "ru", children }) => {
  const [locale, setLocale] = useState<Locale>(initial);

  useEffect(() => {
    try {
      localStorage.setItem("locale", locale);
    } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "ru" ? "ru" : "en";
    }
  }, [locale]);

  const t = useMemo(() => {
    function get(path: string, vars?: Record<string, any>): string {
      const parts = path.split(".");
      let cur: any = dict[locale];
      for (const p of parts) {
        if (cur && typeof cur === "object") cur = cur[p];
        else {
          cur = undefined;
          break;
        }
      }
      if (typeof cur !== "string") return path;
      if (vars) {
        return cur.replace(/\{(\w+)\}/g, (_, k) =>
          vars[k] != null ? String(vars[k]) : ""
        );
      }
      return cur;
    }
    return (path: string, vars?: Record<string, any>) => get(path, vars);
  }, [locale]);

  const value: I18nContextValue = { locale, t, setLocale };
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n outside provider");
  return ctx;
}

export function detectInitialLocale(): Locale {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("locale");
    if (stored === "ru" || stored === "en") return stored;
    const nav = navigator.language.toLowerCase();
    if (nav.startsWith("ru")) return "ru";
  }
  return "ru";
}
