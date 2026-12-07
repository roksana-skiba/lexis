# Lexis — Platforma do nauki angielskiego

Nowoczesna platforma do nauki słownictwa języka angielskiego z poziomami A1–C2.

## Tech Stack

- **React 19** + **Vite**
- **React Router v7** — routing SPA
- **CSS Variables** — dark premium theme (green + dark)
- **DM Serif Display** + **DM Sans** — typografia
- **localStorage** — persystencja postępu i auth

## Funkcjonalności

- ✅ Strona główna z sekcjami Hero, O nas, Poziomy (akordeon), Kontakt
- ✅ Navbar z dropdown Poziomy (A1–C2) + keyboard accessibility
- ✅ Podstrony poziomów `/levels/a1` – `/levels/c2`
- ✅ Fiszki z animacją flip + skróty klawiszowe (K, N, Spacja, ←→)
- ✅ System quizów (pełny, 6 pytań, 8 pytań) + XP system
- ✅ Timer 0–10 min z progress barem, start/pause/reset
- ✅ Panel logowania i rejestracji (JWT-ready, demo auth)
- ✅ Dashboard użytkownika ze statystykami i postępem
- ✅ Progress tracking per poziom (localStorage)
- ✅ Responsywność mobile + desktop
- ✅ Smooth animations i microinteractions

## Uruchomienie

```bash
npm install
npm run dev
```

## Struktura projektu

```
src/
├── components/
│   ├── layout/       # Navbar
│   ├── ui/           # Timer
│   ├── flashcards/   # Flashcards
│   └── quiz/         # Quiz
├── data/
│   └── words.js      # Słówka A1–C2 + quizy
├── hooks/
│   ├── useAuth.jsx   # Auth context
│   ├── useTimer.js   # Custom timer hook
│   └── useProgress.js # Progress tracking
├── pages/
│   ├── HomePage.jsx
│   ├── LevelPage.jsx
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   └── DashboardPage.jsx
├── styles/
│   └── global.css
├── App.jsx
└── main.jsx
```

## Rozszerzenie o backend

Projekt jest gotowy do podłączenia backendu Node.js + Express + PostgreSQL.
Endpointy API:

- `POST /auth/register` / `POST /auth/login`
- `GET /words?level=A1`
- `POST /flashcards/progress`
- `POST /quiz/result`
- `GET /user/profile`
