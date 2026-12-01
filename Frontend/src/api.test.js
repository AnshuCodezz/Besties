import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal browser window/localStorage mock for Node test runner
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  },
};

const {
  createPlayer,
  createQuiz,
  getQuizByCode,
  submitAnswers,
  getLeaderboard,
  getPlayerReview,
  hasPlayerAttempted,
} = await import('./api.js');

function makeQuestion(i) {
  return {
    text: `Question ${i + 1}`,
    image: null,
    options: [
      { text: 'Alpha', image: null },
      { text: 'Beta', image: null },
      { text: 'Gamma', image: null },
      { text: 'Delta', image: null },
    ],
    correctIndex: i % 4,
    explanation: i === 0 ? 'Because Alpha!' : '',
  };
}

test('createPlayer creates unique players even for duplicate names', async () => {
  const p1 = await createPlayer('Alex');
  const p2 = await createPlayer('Alex');
  assert.notEqual(p1.id, p2.id);
  assert.equal(p1.name, 'Alex');
  assert.equal(p2.name, 'Alex');
  assert.notEqual(p1.tag, p2.tag);
});

test('seeded BESTIE leaderboard enforces competition ranking (1, 2, 2, 4, 5)', async () => {
  const board = await getLeaderboard('BESTIE');
  assert.equal(board.quiz.code, 'BESTIE');
  assert.deepEqual(
    board.entries.map((e) => e.rank),
    [1, 2, 2, 4, 5]
  );
  // Duplicate Sam entries have distinct tags
  const sams = board.entries.filter((e) => e.playerName === 'Sam');
  assert.equal(sams.length, 2);
  assert.notEqual(sams[0].playerTag, sams[1].playerTag);
});

test('createQuiz enforces 5-30 question range and hides answers on getQuizByCode', async () => {
  const creator = await createPlayer('Morgan');

  await assert.rejects(
    () =>
      createQuiz({
        creatorId: creator.id,
        creatorName: creator.name,
        creatorTag: creator.tag,
        title: 'Too Short',
        questions: [makeQuestion(0), makeQuestion(1), makeQuestion(2), makeQuestion(3)],
      }),
    /between 5 and 30/
  );

  const validQuestions = Array.from({ length: 5 }, (_, i) => makeQuestion(i));
  const created = await createQuiz({
    creatorId: creator.id,
    creatorName: creator.name,
    creatorTag: creator.tag,
    title: 'Morgan Trivia',
    questions: validQuestions,
  });

  assert.match(created.code, /^[A-Z0-9]{6}$/);
  assert.equal(created.questionCount, 5);

  const fetched = await getQuizByCode(created.code);
  assert.equal(fetched.questions.length, 5);
  assert.equal(fetched.questions[0].correctIndex, undefined);
  assert.equal(fetched.questions[0].explanation, undefined);
});

test('submitAnswers grades accurately and populates review + leaderboard', async () => {
  const creator = await createPlayer('Riley');
  const questions = Array.from({ length: 5 }, (_, i) => makeQuestion(i));
  const quiz = await createQuiz({
    creatorId: creator.id,
    creatorName: creator.name,
    creatorTag: creator.tag,
    title: 'Riley Test',
    questions,
  });

  const friend = await createPlayer('Casey');
  assert.equal(await hasPlayerAttempted(quiz.code, friend.id), false);

  // Answer 4 right and 1 wrong (Q2 wrong: correct is 1, pick 0)
  const answers = [0, 0, 2, 3, 0];
  const review = await submitAnswers({
    code: quiz.code,
    playerId: friend.id,
    answers,
  });

  assert.equal(review.score, 4);
  assert.equal(review.total, 5);
  assert.equal(review.wrongCount, 1);
  assert.equal(review.items[0].isCorrect, true);
  assert.equal(review.items[0].explanation, 'Because Alpha!');
  assert.equal(review.items[1].isCorrect, false);
  assert.equal(review.items[1].selectedIndex, 0);
  assert.equal(review.items[1].correctIndex, 1);

  assert.equal(await hasPlayerAttempted(quiz.code, friend.id), true);

  const fetchedReview = await getPlayerReview(quiz.code, friend.id);
  assert.equal(fetchedReview.score, 4);

  const board = await getLeaderboard(quiz.code);
  assert.equal(board.entries.length, 1);
  assert.equal(board.entries[0].playerId, friend.id);
  assert.equal(board.entries[0].rank, 1);
});
