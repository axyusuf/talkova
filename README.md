# Talkova — AI English speaking tutor

Talkova helps Turkish speakers practise spoken English. You talk or type to an AI tutor, get a pronunciation score, and follow lessons pitched at your level. The app is built with Expo SDK 58 (iOS, Android and web) and its interface is in Turkish.

## Features

- **AI conversation**: voice or text chat with an AI tutor that corrects mistakes and adapts to your CEFR level.
- **Pronunciation score**: your speech is transcribed with whisper.cpp when running locally, or Groq on the server, then compared with the target sentence.
- **Placement test**: finds your level from A1 to C2, and your level goes up as your results improve.
- **Lessons**: 12 original units from A1 to B2, each with hand-written explanations of wrong answers.
- **Words**: themed word packs, flashcards, a mixed practice game and a speed round.
- **Puzzles**: crossword, word search and a daily challenge.
- **Reading**: 40 public-domain classics from Project Gutenberg, with pronunciation and Turkish meaning under each word, plus AI translation.
- **Progress**: goals, streaks and statistics. Your name and progress stay on the device and are not sent to the AI.

## Getting started

Requires Node ≥ 22.13 (`scripts/dev-env.ps1` puts a project-local Node 22 on PATH).

```powershell
. .\scripts\dev-env.ps1
npm install
npx expo start --port 8095     # web / dev server
.\EXPO-GO-BASLAT.bat           # phone via Expo Go (cloudflared tunnel, port 8087)
npm run check                  # typecheck + lint + tests
```

The backend is Expo Router API routes (`src/app/api/*+api.ts`). They run in the dev server locally and on EAS Hosting in production.

## Configuration

Copy `.env.example` to `.env`. Keys stay on the server only.

| Variable | Purpose |
|---|---|
| `OPENROUTER_API_KEY` | AI chat, feedback, translation. Without it the app answers in "Demo AI" mode. |
| `OPENROUTER_MODELS` | Optional comma-separated model order (falls back to a free-model chain) |
| `GROQ_API_KEY` | Optional server-side speech-to-text |

## Deploying the API

```bash
npx expo export -p web
npx eas-cli@latest deploy --prod --environment production
```

## Credits

- Turkish word glosses: [FreeDict](https://freedict.org) English–Turkish dictionary (GPL-2.0-or-later).
- Pronunciations: CMU Pronouncing Dictionary.
- Books: Project Gutenberg (public domain).

## License

Proprietary. All rights reserved. Bundled third-party data keeps its own license.
