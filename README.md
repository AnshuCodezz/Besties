# Besties?

Create a quiz about yourself, share the link, and find out which of your friends know you best.

## How it works

1. Enter a name (no accounts, no passwords).
2. Build a quiz of 5 to 30 questions, each with four options, one correct answer, an optional explanation, and optional 16:9 images.
3. Complete the quiz to get a short code and a shareable link.
4. Friends open the link, enter a name, and answer one question per screen.
5. Everyone sees their full review at the end, and each quiz has its own public leaderboard.

## Status

Work in progress.

- **Frontend:** working, running on mock data stored in the browser.
- **Backend:** in progress. The API is being designed and built to replace the mock data.

## Tech stack

- **Frontend:** React, Vite
- **Backend:** Python, FastAPI

## A note on how it's built

The backend is written by me. The frontend was built with an AI coding tool, since the goal of this project is to learn backend development. The mock API in `Frontend/src/api.js` defines exactly what the backend has to provide.

## Project structure

```
Backend/    FastAPI app
Frontend/   React + Vite app
```

## Running the frontend

```
cd Frontend
npm install
npm run dev
```

Then open the local address Vite prints (usually http://localhost:5173).

## License

MIT