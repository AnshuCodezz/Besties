# Besties? Frontend

A mobile-first React + Vite frontend for **Besties?**, a playful friend-quiz web app where creators build quizzes about themselves, share a link, and compete with friends on per-quiz leaderboards.

## How to Run Locally

From inside the `Frontend/` directory:

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (typically `http://localhost:5173`).

To create a production build and preview it:

```bash
npm run build
npm run preview
```

To run the mock API tests:

```bash
npm test
```

## Where the Mock Data & API Live

All data fetching and mutations are isolated in a single module:

- **`src/api.js`** — Exports async Promise-based functions backed by `localStorage` (seeded with sample quizzes `BESTIE` and `COSMIC` on first load):
  - `createPlayer(name)`
  - `createQuiz({ creatorId, creatorName, creatorTag, title, questions })`
  - `getQuizByCode(code)`
  - `submitAnswers({ code, playerId, answers })`
  - `getLeaderboard(code)`
  - `getPlayerReview(code, playerId)`
  - `hasPlayerAttempted(code, playerId)`

When the FastAPI backend is ready, replace the implementations inside `src/api.js` with `fetch()` calls to the backend endpoints—no screen components need to change.

Current player session state (`localStorage`) is handled separately in `src/utils/playerStorage.js` and `src/context/PlayerContext.jsx`.

## Routes

- `/` — Home screen (`HomeScreen.jsx`, gated by `NameGateModal` when no current player is stored)
- `/q/:code` — Shared link entry (`SharedLinkScreen.jsx` -> skips Home and goes straight to Name Gate for that quiz, then into Play)
- `/create` — Quiz builder (`CreateQuizScreen.jsx`, 5–30 questions with locked 16:9 `ImageCropModal`)
- `/share/:code` — Post-create share screen (`ShareScreen.jsx`, code, link, Copy, and native Share sheet)
- `/play/:code` — Single-question-per-screen quiz player (`PlayScreen.jsx`)
- `/review/:code/:playerId` — Score summary, right/wrong breakdown, explanations, and confetti (`ReviewScreen.jsx`)
- `/leaderboard/:code` — Public quiz leaderboard with tie ranking (`1, 2, 2, 4`) and tap-through player reviews (`LeaderboardScreen.jsx`)

## Link Preview Meta Tags (Open Graph)

Placeholder Open Graph tags (`og:title` = `Besties?`, `og:description` = `Create quiz and find out how well your friends know you`) live in `index.html`. Because chat apps do not execute JavaScript when unfurling links, the FastAPI backend will need to serve dynamic per-quiz Open Graph tags for shared `/q/:code` URLs later.
