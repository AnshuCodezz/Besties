/**
 * Mock API module for Besties?
 *
 * All data operations live in this single module and return Promises so the real
 * FastAPI backend can replace these functions later without changing any screens.
 */

const DB_STORAGE_KEY = 'besties_mock_db_v1';
const SIMULATED_LATENCY_MS = 140;

function delay(ms = SIMULATED_LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeCode(rawCode) {
  return String(rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function makeSvg16x9(bgStart, bgEnd, emoji, label, accent = '#ffffff') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}" />
        <stop offset="100%" stop-color="${bgEnd}" />
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)" />
    <circle cx="130" cy="95" r="72" fill="${accent}" opacity="0.28" />
    <circle cx="675" cy="365" r="98" fill="${accent}" opacity="0.25" />
    <circle cx="400" cy="182" r="88" fill="#ffffff" opacity="0.65" />
    <text x="400" y="205" text-anchor="middle" font-size="88" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
    <rect x="210" y="308" width="380" height="58" rx="29" fill="#ffffff" opacity="0.88" />
    <text x="400" y="346" text-anchor="middle" font-size="27" font-weight="700" fill="#372342" font-family="Nunito, ui-rounded, system-ui, sans-serif">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createSeedDatabase() {
  const mayaImgMidnight = makeSvg16x9('#FFD6EA', '#E3D4FF', '🍜', '11 PM Craving Check', '#FF94C8');
  const optCafe = makeSvg16x9('#FFE4D6', '#FFD5E5', '☕', 'Bookstore Cafe', '#FFB088');
  const optBeach = makeSvg16x9('#FFF0D1', '#FFD2E6', '🌅', 'Sunset Beach', '#FF9D6E');
  const optArcade = makeSvg16x9('#E4D7FF', '#FFD9EE', '🕹️', 'Arcade Night', '#B794F4');
  const optStars = makeSvg16x9('#DCEBFF', '#E9D8FF', '✨', 'Stargazing', '#9F7AEA');
  const liamRoadtrip = makeSvg16x9('#E1FBEF', '#E5DBFF', '🚗', 'Roadtrip Playlist', '#6EE7B7');

  return {
    players: {
      seed_maya: { id: 'seed_maya', name: 'Maya', tag: '1024', createdAt: '2026-11-28T10:00:00.000Z' },
      seed_liam: { id: 'seed_liam', name: 'Liam', tag: '2048', createdAt: '2026-11-28T11:00:00.000Z' },
      seed_chloe: { id: 'seed_chloe', name: 'Chloe', tag: '4419', createdAt: '2026-11-29T09:10:00.000Z' },
      seed_sam_1: { id: 'seed_sam_1', name: 'Sam', tag: '2083', createdAt: '2026-11-29T09:30:00.000Z' },
      seed_jordan: { id: 'seed_jordan', name: 'Jordan', tag: '7712', createdAt: '2026-11-29T10:15:00.000Z' },
      seed_sam_2: { id: 'seed_sam_2', name: 'Sam', tag: '9150', createdAt: '2026-11-29T11:05:00.000Z' },
      seed_ava: { id: 'seed_ava', name: 'Ava', tag: '3305', createdAt: '2026-11-29T12:20:00.000Z' },
    },
    quizzes: {
      BESTIE: {
        code: 'BESTIE',
        title: 'How well do you know Maya?',
        creatorId: 'seed_maya',
        creatorName: 'Maya',
        creatorTag: '1024',
        createdAt: '2026-11-28T10:05:00.000Z',
        questions: [
          {
            id: 'b_q1',
            text: "What's Maya's unstoppable 11 PM comfort snack?",
            image: mayaImgMidnight,
            options: [
              { id: 'b_q1_o0', text: 'Spicy ramen with soft egg', image: null },
              { id: 'b_q1_o1', text: 'Iced strawberry mochi', image: null },
              { id: 'b_q1_o2', text: 'Garlic truffle fries', image: null },
              { id: 'b_q1_o3', text: 'Cinnamon sugar toast', image: null },
            ],
            correctIndex: 0,
            explanation: 'Extra chili crisp and a soft-boiled egg every single time.',
          },
          {
            id: 'b_q2',
            text: 'Which coffee order does Maya get without even looking at the menu?',
            image: null,
            options: [
              { id: 'b_q2_o0', text: 'Hot vanilla latte', image: null },
              { id: 'b_q2_o1', text: 'Iced oat matcha', image: null },
              { id: 'b_q2_o2', text: 'Double espresso tonic', image: null },
              { id: 'b_q2_o3', text: 'Caramel cold foam brew', image: null },
            ],
            correctIndex: 1,
            explanation: 'Iced oat matcha, lightly sweetened, rain or shine.',
          },
          {
            id: 'b_q3',
            text: 'Pick Maya’s dream Sunday afternoon hangout:',
            image: null,
            options: [
              { id: 'b_q3_o0', text: 'Cozy bookstore cafe', image: optCafe },
              { id: 'b_q3_o1', text: 'Sunset beach picnic', image: optBeach },
              { id: 'b_q3_o2', text: 'Retro arcade marathon', image: optArcade },
              { id: 'b_q3_o3', text: 'Rooftop stargazing', image: optStars },
            ],
            correctIndex: 0,
            explanation: 'Two hours browsing paperbacks and sharing pastries wins every time.',
          },
          {
            id: 'b_q4',
            text: 'What always makes Maya laugh way harder than it should?',
            image: null,
            options: [
              { id: 'b_q4_o0', text: 'Dramatic cat videos', image: null },
              { id: 'b_q4_o1', text: 'Terrible dad puns', image: null },
              { id: 'b_q4_o2', text: 'Misheard song lyrics', image: null },
              { id: 'b_q4_o3', text: 'Awkward autocorrects', image: null },
            ],
            correctIndex: 2,
            explanation: 'She still insists the song says "lonely Starbucks lovers".',
          },
          {
            id: 'b_q5',
            text: 'If Maya goes missing at a house party, where is she?',
            image: null,
            options: [
              { id: 'b_q5_o0', text: 'DJ-ing in the living room', image: null },
              { id: 'b_q5_o1', text: 'Befriending the host’s pet', image: null },
              { id: 'b_q5_o2', text: 'Organizing the snack table', image: null },
              { id: 'b_q5_o3', text: 'Taking polaroids on the porch', image: null },
            ],
            correctIndex: 1,
            explanation: 'If there is a dog or cat in the room, good luck getting Maya back.',
          },
          {
            id: 'b_q6',
            text: 'What color palette is Maya weirdly loyal to?',
            image: null,
            options: [
              { id: 'b_q6_o0', text: 'Neon lime & black', image: null },
              { id: 'b_q6_o1', text: 'Navy & crisp white', image: null },
              { id: 'b_q6_o2', text: 'Pastel pink & lavender', image: null },
              { id: 'b_q6_o3', text: 'Terracotta & sage', image: null },
            ],
            correctIndex: 2,
            explanation: '',
          },
        ],
      },
      COSMIC: {
        code: 'COSMIC',
        title: "Liam's Late-Night Trivia",
        creatorId: 'seed_liam',
        creatorName: 'Liam',
        creatorTag: '2048',
        createdAt: '2026-11-28T11:10:00.000Z',
        questions: [
          {
            id: 'c_q1',
            text: 'Who gets aux cord duty first on Liam’s roadtrips?',
            image: liamRoadtrip,
            options: [
              { id: 'c_q1_o0', text: 'Whoever sits shotgun', image: null },
              { id: 'c_q1_o1', text: 'Only Liam touches the aux', image: null },
              { id: 'c_q1_o2', text: 'Everyone adds 2 songs', image: null },
              { id: 'c_q1_o3', text: 'True crime podcasts only', image: null },
            ],
            correctIndex: 2,
            explanation: 'Democratic queue: two bangers each before repeating!',
          },
          {
            id: 'c_q2',
            text: "Liam's unbeatable Mario Kart main is:",
            image: null,
            options: [
              { id: 'c_q2_o0', text: 'Toad', image: null },
              { id: 'c_q2_o1', text: 'Yoshi', image: null },
              { id: 'c_q2_o2', text: 'Shy Guy', image: null },
              { id: 'c_q2_o3', text: 'Rosalina', image: null },
            ],
            correctIndex: 2,
            explanation: 'Pink Shy Guy on the Biddybuggy—undefeated.',
          },
          {
            id: 'c_q3',
            text: 'How early does Liam actually arrive at the airport?',
            image: null,
            options: [
              { id: 'c_q3_o0', text: '3 hours before boarding', image: null },
              { id: 'c_q3_o1', text: '90 minutes sharp', image: null },
              { id: 'c_q3_o2', text: 'Sprinting as doors close', image: null },
              { id: 'c_q3_o3', text: 'Sleeps at the terminal', image: null },
            ],
            correctIndex: 0,
            explanation: 'Full dad mode: 3 hours early plus an emergency neck pillow.',
          },
          {
            id: 'c_q4',
            text: 'Best pizza topping combo according to Liam?',
            image: null,
            options: [
              { id: 'c_q4_o0', text: 'Classic margherita', image: null },
              { id: 'c_q4_o1', text: 'Pepperoni & hot honey', image: null },
              { id: 'c_q4_o2', text: 'Pineapple & jalapeño', image: null },
              { id: 'c_q4_o3', text: 'Four cheese white pie', image: null },
            ],
            correctIndex: 1,
            explanation: 'Hot honey drizzle changed everything.',
          },
          {
            id: 'c_q5',
            text: 'What hobby did Liam pick up last summer and never shut up about?',
            image: null,
            options: [
              { id: 'c_q5_o0', text: 'Ceramics & pottery', image: null },
              { id: 'c_q5_o1', text: 'Sourdough baking', image: null },
              { id: 'c_q5_o2', text: 'Film photography', image: null },
              { id: 'c_q5_o3', text: 'Bouldering', image: null },
            ],
            correctIndex: 2,
            explanation: 'Half his camera roll is blurry golden-hour streetlamps.',
          },
        ],
      },
    },
    attempts: {
      BESTIE: [
        {
          playerId: 'seed_chloe',
          playerName: 'Chloe',
          playerTag: '4419',
          answers: [0, 1, 0, 2, 1, 2],
          score: 6,
          total: 6,
          submittedAt: '2026-11-29T09:14:00.000Z',
        },
        {
          playerId: 'seed_sam_1',
          playerName: 'Sam',
          playerTag: '2083',
          answers: [0, 1, 0, 2, 1, 3],
          score: 5,
          total: 6,
          submittedAt: '2026-11-29T09:34:00.000Z',
        },
        {
          playerId: 'seed_jordan',
          playerName: 'Jordan',
          playerTag: '7712',
          answers: [0, 1, 1, 2, 1, 2],
          score: 5,
          total: 6,
          submittedAt: '2026-11-29T10:19:00.000Z',
        },
        {
          playerId: 'seed_sam_2',
          playerName: 'Sam',
          playerTag: '9150',
          answers: [0, 0, 0, 2, 2, 2],
          score: 4,
          total: 6,
          submittedAt: '2026-11-29T11:09:00.000Z',
        },
        {
          playerId: 'seed_ava',
          playerName: 'Ava',
          playerTag: '3305',
          answers: [1, 1, 2, 2, 1, 0],
          score: 3,
          total: 6,
          submittedAt: '2026-11-29T12:24:00.000Z',
        },
      ],
      COSMIC: [
        {
          playerId: 'seed_maya',
          playerName: 'Maya',
          playerTag: '1024',
          answers: [2, 2, 0, 1, 2],
          score: 5,
          total: 5,
          submittedAt: '2026-11-29T14:00:00.000Z',
        },
        {
          playerId: 'seed_chloe',
          playerName: 'Chloe',
          playerTag: '4419',
          answers: [2, 1, 0, 1, 2],
          score: 4,
          total: 5,
          submittedAt: '2026-11-29T14:30:00.000Z',
        },
      ],
    },
  };
}

let inMemoryDb = null;

function loadDb() {
  if (inMemoryDb) return inMemoryDb;
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      inMemoryDb = JSON.parse(raw);
      return inMemoryDb;
    }
  } catch {
    // Fall back to in-memory seed
  }
  inMemoryDb = createSeedDatabase();
  saveDb(inMemoryDb);
  return inMemoryDb;
}

function saveDb(db) {
  inMemoryDb = db;
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues while keeping in-memory copy alive
  }
}

function generateQuizCode(existingQuizzes) {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 25; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    if (!existingQuizzes[code]) return code;
  }
  return `B${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

function generateUniqueTag(players, cleanName) {
  const existingTagsForName = new Set(
    Object.values(players)
      .filter((p) => p.name.toLowerCase() === cleanName.toLowerCase())
      .map((p) => p.tag)
  );
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const tag = String(Math.floor(1000 + Math.random() * 9000));
    if (!existingTagsForName.has(tag)) return tag;
  }
  return String(Date.now()).slice(-4);
}

function buildReviewPayload(quiz, attempt) {
  const items = quiz.questions.map((question, index) => {
    const selectedIndex = attempt.answers[index];
    const isCorrect = selectedIndex === question.correctIndex;
    return {
      questionId: question.id,
      index,
      text: question.text,
      image: question.image || null,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation || '',
    };
  });

  return {
    quiz: {
      code: quiz.code,
      title: quiz.title,
      creatorName: quiz.creatorName,
      creatorTag: quiz.creatorTag,
    },
    player: {
      id: attempt.playerId,
      name: attempt.playerName,
      tag: attempt.playerTag,
    },
    score: attempt.score,
    total: attempt.total,
    wrongCount: attempt.total - attempt.score,
    submittedAt: attempt.submittedAt,
    items,
  };
}

/**
 * Create a brand-new player every time a name is submitted.
 * Duplicate names are allowed and receive unique IDs + short tags.
 */
export async function createPlayer(name) {
  await delay();
  const cleanName = String(name || '').trim();
  if (!cleanName) {
    throw new Error('Please enter your name to continue.');
  }

  const db = loadDb();
  const id = `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const tag = generateUniqueTag(db.players, cleanName);
  const player = {
    id,
    name: cleanName,
    tag,
    createdAt: new Date().toISOString(),
  };

  db.players[id] = player;
  saveDb(db);
  return player;
}

/**
 * Create and finalize a quiz (5 to 30 questions). No editing or deleting after creation.
 */
export async function createQuiz({ creatorId, creatorName, creatorTag, title, questions }) {
  await delay(180);
  if (!creatorId || !creatorName) {
    throw new Error('You need a player name before creating a quiz.');
  }
  if (!Array.isArray(questions) || questions.length < 5 || questions.length > 30) {
    throw new Error('A quiz must have between 5 and 30 questions.');
  }

  const db = loadDb();
  const code = generateQuizCode(db.quizzes);
  const cleanTitle = String(title || '').trim() || `How well do you know ${creatorName}?`;

  const sanitizedQuestions = questions.map((q, qIdx) => {
    const qText = String(q.text || '').trim();
    if (!qText) {
      throw new Error(`Question ${qIdx + 1} needs question text.`);
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Question ${qIdx + 1} must have exactly 4 options.`);
    }
    const cleanOptions = q.options.map((opt, oIdx) => {
      const optText = String(opt?.text || '').trim();
      const optImg = opt?.image || null;
      if (!optText && !optImg) {
        throw new Error(`Question ${qIdx + 1}, Option ${oIdx + 1} needs text or an image.`);
      }
      return {
        id: `${code}_q${qIdx}_o${oIdx}`,
        text: optText,
        image: optImg,
      };
    });

    if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) {
      throw new Error(`Question ${qIdx + 1} needs one option marked correct.`);
    }

    return {
      id: `${code}_q${qIdx}`,
      text: qText,
      image: q.image || null,
      options: cleanOptions,
      correctIndex: q.correctIndex,
      explanation: String(q.explanation || '').trim(),
    };
  });

  const quiz = {
    code,
    title: cleanTitle,
    creatorId,
    creatorName,
    creatorTag: creatorTag || '0000',
    createdAt: new Date().toISOString(),
    questions: sanitizedQuestions,
  };

  db.quizzes[code] = quiz;
  db.attempts[code] = [];
  saveDb(db);

  return {
    code: quiz.code,
    title: quiz.title,
    creatorId: quiz.creatorId,
    creatorName: quiz.creatorName,
    creatorTag: quiz.creatorTag,
    createdAt: quiz.createdAt,
    questionCount: quiz.questions.length,
  };
}

/**
 * Fetch a quiz by its short code for preview or playing.
 * Strips correctIndex & explanation so answers aren't leaked before submission.
 */
export async function getQuizByCode(rawCode) {
  await delay();
  const code = normalizeCode(rawCode);
  if (!code) {
    throw new Error('Please enter a quiz code.');
  }

  const db = loadDb();
  const quiz = db.quizzes[code];
  if (!quiz) {
    throw new Error(`We couldn't find a quiz with code "${code}".`);
  }

  return {
    code: quiz.code,
    title: quiz.title,
    creatorName: quiz.creatorName,
    creatorTag: quiz.creatorTag,
    createdAt: quiz.createdAt,
    questionCount: quiz.questions.length,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      image: q.image || null,
      options: q.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        image: opt.image || null,
      })),
    })),
  };
}

/**
 * Submit a player's finalized answers for a quiz and receive their graded review.
 */
export async function submitAnswers({ code: rawCode, playerId, answers }) {
  await delay(180);
  const code = normalizeCode(rawCode);
  const db = loadDb();
  const quiz = db.quizzes[code];
  if (!quiz) {
    throw new Error(`Quiz "${code}" not found.`);
  }

  const player = db.players[playerId];
  if (!player) {
    throw new Error('Player session not found. Please enter your name again.');
  }

  const existingAttempts = db.attempts[code] || [];
  const alreadySubmitted = existingAttempts.find((a) => a.playerId === playerId);
  if (alreadySubmitted) {
    return buildReviewPayload(quiz, alreadySubmitted);
  }

  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
    throw new Error('Please answer every question before submitting.');
  }

  let score = 0;
  quiz.questions.forEach((question, index) => {
    if (answers[index] === question.correctIndex) {
      score += 1;
    }
  });

  const attempt = {
    playerId: player.id,
    playerName: player.name,
    playerTag: player.tag,
    answers: [...answers],
    score,
    total: quiz.questions.length,
    submittedAt: new Date().toISOString(),
  };

  db.attempts[code] = [...existingAttempts, attempt];
  saveDb(db);

  return buildReviewPayload(quiz, attempt);
}

/**
 * Get the public leaderboard for a quiz.
 * Uses standard competition ranking (1, 2, 2, 4) for ties.
 */
export async function getLeaderboard(rawCode) {
  await delay();
  const code = normalizeCode(rawCode);
  const db = loadDb();
  const quiz = db.quizzes[code];
  if (!quiz) {
    throw new Error(`Quiz "${code}" not found.`);
  }

  const rawAttempts = [...(db.attempts[code] || [])];
  rawAttempts.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
  });

  let currentRank = 1;
  const entries = rawAttempts.map((attempt, index) => {
    if (index > 0 && attempt.score < rawAttempts[index - 1].score) {
      currentRank = index + 1;
    }
    return {
      rank: currentRank,
      playerId: attempt.playerId,
      playerName: attempt.playerName,
      playerTag: attempt.playerTag,
      score: attempt.score,
      total: attempt.total,
      submittedAt: attempt.submittedAt,
    };
  });

  return {
    quiz: {
      code: quiz.code,
      title: quiz.title,
      creatorName: quiz.creatorName,
      creatorTag: quiz.creatorTag,
      questionCount: quiz.questions.length,
    },
    entries,
  };
}

/**
 * Get a specific player's full review for a quiz.
 */
export async function getPlayerReview(rawCode, playerId) {
  await delay();
  const code = normalizeCode(rawCode);
  const db = loadDb();
  const quiz = db.quizzes[code];
  if (!quiz) {
    throw new Error(`Quiz "${code}" not found.`);
  }

  const attempts = db.attempts[code] || [];
  const attempt = attempts.find((a) => a.playerId === playerId);
  if (!attempt) {
    throw new Error('Could not find this player’s quiz review.');
  }

  return buildReviewPayload(quiz, attempt);
}

/**
 * Helper to check if a given player ID has already completed a quiz.
 */
export async function hasPlayerAttempted(rawCode, playerId) {
  await delay(40);
  if (!playerId) return false;
  const code = normalizeCode(rawCode);
  const db = loadDb();
  const attempts = db.attempts[code] || [];
  return attempts.some((a) => a.playerId === playerId);
}
