**[English](README.md) | [Русский](README.ru.md)**

# 🇰🇷 HangeulMaster

**Free web app for learning Korean from scratch.** Hangul, vocabulary, syllables, grammar — all in one place with interactive exercises and progress tracking.

Study 5–10 minutes a day. Progress saves automatically. Works offline.

![Home page](screens/hanguile%20(1).png)

---

## ✨ Features

### 📝 Learn Hangul

All Korean consonants and vowels with transcription. Basic and double (fortis) consonants, simple and complex vowels.

![Hangul](screens/hanguile%20(2).png)

### 🎯 Quizzes & Input Mode

Two modes for every module:
- **Choice Mode** — pick the correct answer from four options
- **Input Mode** — type the answer from memory

![Quiz](screens/hanguile%20(3).png)

### 📚 100 Common Words

Most frequent vocabulary with categories: greetings, food, time, family, emotions, and more. Search and filter by category.

![Words](screens/hanguile%20(5).png)

### 📖 Word Learning Mode

Before a quiz, review and memorize words in a dedicated learning mode.

![Learning words](screens/hanguile%20(4).png)

### 🔤 500 Common Syllables

Extended syllable set for reading practice — covers ~90% of Korean texts.

![Syllables](screens/hanguile%20(6).png)
![Syllable quiz](screens/hanguile%20(7).png)

### 🗣 Grammar

Step-by-step sentence building lessons. Theory with examples, then practice — assemble sentences from word blocks.

![Grammar](screens/hanguile%20(8).png)
![Grammar lesson](screens/hanguile%20(9).png)

### 📊 Progress & Achievements

Detailed stats: total score, day streak, accuracy, session count. Per-module breakdown. 30 achievements to unlock.

![Progress](screens/hanguile%20(10).png)
![Achievements](screens/hanguile%20(11).png)

### 🔐 Seed Phrase Authentication

No passwords, no email. On registration, a unique 12-word phrase is generated (BIP39 standard). Write it down — sign in from any device. Progress syncs via cloud.

Nicknames are auto-generated (SwiftFox42, BraveEagle77...).

### 🌐 Bilingual Interface

Russian and English. One-click switch.

### 🌙 Dark & Light Theme

---

## 🛠 Tech Stack

| Client | Server | Database |
|--------|--------|----------|
| React 18 | Express 5 | MongoDB |
| TypeScript | Node.js | Dexie (IndexedDB) |
| Vite | BIP39 | |
| Tailwind CSS | HMAC-auth | |
| Radix UI | | |
| Wouter | | |

---

## 🚀 Quick Start

```bash
git clone <repo-url>
cd Hangeul-Learn-App
npm install
cp .env.example .env
# Fill .env with your data
npm run dev
```

Open `http://localhost:5173`

---

## 📋 ENV Variables

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `MONGO_DB` | Database name |
| `SESSION_SECRET` | Session signing secret (32+ chars) |
| `PORT` | Server port (default 3001) |

---

## 🌍 Deploy

Ready to deploy on **Vercel**. Add ENV variables in project settings and deploy.

Also works with **Docker**:

```bash
docker build -t hangeul .
docker run -e MONGO_URI=... -e SESSION_SECRET=... -p 3000:3000 hangeul
```

---

*by [WinterWeb](https://winterweb.ru)*
