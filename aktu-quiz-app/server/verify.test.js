import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const PORT = 3099;
const BASE = `http://localhost:${PORT}`;

const server = spawn('node', ['--no-warnings', 'server/server.js'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe']
});

let serverOutput = '';
server.stdout.on('data', (chunk) => {
  serverOutput += chunk.toString();
});
server.stderr.on('data', (chunk) => {
  serverOutput += chunk.toString();
});

async function waitForServer(retries = 20) {
  for (let i = 0; i < retries; i += 1) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      // Wait and retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Server did not start in time. Output:\n${serverOutput}`);
}

try {
  await waitForServer();

  // 1. Verify subjects, updated codes, and 120 seeded questions
  const subjRes = await fetch(`${BASE}/api/subjects`);
  assert.equal(subjRes.status, 200);
  const subjData = await subjRes.json();
  assert.equal(subjData.subjects.length, 6);
  assert.equal(subjData.totalQuestionBank, 120);
  const expectedCodes = {
    chemistry: 'AAS102D',
    calculus: 'AAS103D',
    electronics: 'AEC101A',
    mechanical: 'AME101A',
    communication: 'AAS105',
    programming: 'ACS105'
  };
  for (const s of subjData.subjects) {
    assert.equal(s.questionCounts.total, 20, `${s.id} should have 20 questions`);
    assert.equal(s.code, expectedCodes[s.id], `${s.id} code mismatch`);
  }

  // 2. Verify Full Mock Test returns 30 randomized questions across all 6 subjects
  const mockRes = await fetch(`${BASE}/api/questions?subjectId=mock&count=30`);
  assert.equal(mockRes.status, 200);
  const mockData = await mockRes.json();
  assert.equal(mockData.questions.length, 30);
  const coveredSubjects = new Set(mockData.questions.map((q) => q.subjectId));
  assert.equal(coveredSubjects.size, 6, 'Mock test must cover all 6 subjects');

  // 3. Verify Subject + Difficulty filtering
  const elecEasyRes = await fetch(
    `${BASE}/api/questions?subjectId=electronics&difficulty=Easy&count=5`
  );
  const elecEasyData = await elecEasyRes.json();
  assert.equal(elecEasyData.questions.length, 5);
  assert.ok(elecEasyData.questions.every((q) => q.difficulty === 'Easy'));

  // 4. Verify MSQ and numerical evaluation + keyFormula/badges + Mistake Bank
  const progRes = await fetch(
    `${BASE}/api/questions?subjectId=programming&difficulty=All&count=20`
  );
  const progData = await progRes.json();
  assert.ok(progData.questions.every((q) => q.type !== 'open_ended'), 'No open-ended questions');
  assert.ok(
    progData.questions.every((q) => q.keyFormula === undefined),
    'keyFormula must not leak before submission'
  );
  assert.ok(
    progData.questions.some((q) => Array.isArray(q.badges) && q.badges.length > 0),
    'Expected PYQ / High Weightage badges on questions'
  );

  const TEST_USER = { 'Content-Type': 'application/json', 'X-User-Id': 'verify-test-user' };

  const msqQ = progData.questions.find((q) => q.type === 'msq' && q.topic === 'Python Data Structures');
  assert.ok(msqQ, 'Expected Python mutability MSQ');
  const evalPost = (questionId, userAnswer) =>
    fetch(`${BASE}/api/evaluate`, {
      method: 'POST',
      headers: TEST_USER,
      body: JSON.stringify({ questionId, userAnswer })
    }).then((r) => r.json());

  const msqPass = await evalPost(msqQ.id, ['list', 'dict', 'set']);
  assert.equal(msqPass.isCorrect, true);
  assert.ok(msqPass.keyFormula, 'Expected keyFormula on evaluation');
  assert.deepEqual([...msqPass.correctAnswer].sort(), ['dict', 'list', 'set']);
  assert.equal((await evalPost(msqQ.id, ['list', 'dict'])).isCorrect, false, 'partial must fail');
  assert.equal((await evalPost(msqQ.id, ['list', 'dict', 'set', 'tuple'])).isCorrect, false);

  const numQ = progData.questions.find((q) => q.type === 'numerical' && q.topic === 'Python Basics');
  assert.ok(numQ, 'Expected Python numerical question');
  assert.equal((await evalPost(numQ.id, '7')).isCorrect, false);
  let progSnap = await fetch(`${BASE}/api/progress`, { headers: { 'X-User-Id': 'verify-test-user' } }).then((r) => r.json());
  assert.ok(progSnap.mistakeBankIds.includes(numQ.id), 'Wrong answer must enter Mistake Bank');

  // Retry correctly -> removed from Mistake Bank & added to mastered
  assert.equal((await evalPost(numQ.id, '6')).isCorrect, true);
  progSnap = await fetch(`${BASE}/api/progress`, { headers: { 'X-User-Id': 'verify-test-user' } }).then((r) => r.json());
  assert.ok(!progSnap.mistakeBankIds.includes(numQ.id), 'Correct retry must remove from Mistake Bank');
  assert.ok(progSnap.masteredIds.includes(numQ.id), 'Correct answer must mark mastered');
  assert.ok(progSnap.masteredBySubject.programming >= 1, 'Expected subject mastery count');

  // Verify empty answer fails
  assert.equal((await evalPost(numQ.id, '')).isCorrect, false);

  // Verify Bookmark toggle
  const bmOn = await fetch(`${BASE}/api/progress/bookmarks/toggle`, {
    method: 'POST',
    headers: TEST_USER,
    body: JSON.stringify({ questionId: numQ.id })
  }).then((r) => r.json());
  assert.equal(bmOn.bookmarked, true);
  const bmOff = await fetch(`${BASE}/api/progress/bookmarks/toggle`, {
    method: 'POST',
    headers: TEST_USER,
    body: JSON.stringify({ questionId: numQ.id })
  }).then((r) => r.json());
  assert.equal(bmOff.bookmarked, false);

  // Verify Exam Mode batch evaluation
  const batchRes = await fetch(`${BASE}/api/evaluate/batch`, {
    method: 'POST',
    headers: TEST_USER,
    body: JSON.stringify({
      items: [
        { questionId: msqQ.id, userAnswer: ['list', 'dict', 'set'] },
        { questionId: numQ.id, userAnswer: '6' }
      ]
    })
  });
  assert.equal(batchRes.status, 200);
  const batchData = await batchRes.json();
  assert.equal(batchData.totalQuestions, 2);
  assert.equal(batchData.correctCount, 2);
  assert.equal(batchData.scorePercent, 100);

  // Verify 1v1 Challenge link creation & deterministic retrieval
  const chRes = await fetch(`${BASE}/api/challenges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subjectId: 'programming',
      subjectName: 'Programming Languages',
      quizMode: 'exam',
      questionIds: [msqQ.id, numQ.id],
      challengerName: 'TestRunner',
      challengerScore: 80,
      challengerCorrect: 1,
      totalQuestions: 2,
      timeTakenSeconds: 45
    })
  });
  assert.equal(chRes.status, 201);
  const chCreated = await chRes.json();
  assert.ok(chCreated.sharePath.includes('challenge=true'));
  const chGet = await fetch(`${BASE}/api/challenges/${chCreated.challengeId}`).then((r) => r.json());
  assert.equal(chGet.challenge.challengerScore, 80);
  assert.deepEqual(chGet.questions.map((q) => q.id), [msqQ.id, numQ.id]);

  // 5. Verify Attempt Persistence + Streak + Analytics + Cleanup
  const createAttemptRes = await fetch(`${BASE}/api/attempts`, {
    method: 'POST',
    headers: TEST_USER,
    body: JSON.stringify({
      subjectId: 'electronics',
      subjectName: 'Fundamentals of Electronics Engineering',
      mode: 'subject',
      quizMode: 'exam',
      difficulty: 'All',
      totalQuestions: 5,
      correctCount: 4,
      scorePercent: 80,
      timeTakenSeconds: 95,
      typeBreakdown: { mcq: { total: 3, correct: 3 }, true_false: { total: 1, correct: 1 }, numerical: { total: 1, correct: 0 } },
      answers: []
    })
  });
  assert.equal(createAttemptRes.status, 201);
  const { attempt, progress: attemptProgress } = await createAttemptRes.json();
  assert.equal(attempt.scorePercent, 80);
  assert.equal(attempt.quizMode, 'exam');
  assert.ok(attemptProgress.streak.current >= 1, 'Expected streak to increment');

  const analyticsRes = await fetch(`${BASE}/api/analytics`);
  const analyticsData = await analyticsRes.json();
  assert.ok(analyticsData.summary.totalAttempts >= 1);
  assert.ok(analyticsData.progression.some((p) => p.id === attempt.id));

  await fetch(`${BASE}/api/attempts/${attempt.id}`, { method: 'DELETE' });

  // 5b. Verify Settings & Leaderboard API routes
  const putSettingsRes = await fetch(`${BASE}/api/settings`, {
    method: 'PUT',
    headers: TEST_USER,
    body: JSON.stringify({
      displayName: 'Test_AKTU_Bot',
      branch: 'CS-AI',
      avatarIcon: 'Rocket',
      avatarColor: 'violet',
      darkMode: true,
      soundEnabled: false,
      defaultQuizMode: 'exam',
      defaultTimerSeconds: 45
    })
  });
  assert.equal(putSettingsRes.status, 200);
  const putSettingsData = await putSettingsRes.json();
  assert.equal(putSettingsData.settings.displayName, 'Test_AKTU_Bot');
  assert.equal(putSettingsData.settings.branch, 'CS-AI');
  assert.equal(putSettingsData.settings.darkMode, true);
  assert.equal(putSettingsData.settings.defaultTimerSeconds, 45);

  const postScoreRes = await fetch(`${BASE}/api/leaderboard/score`, {
    method: 'POST',
    headers: TEST_USER,
    body: JSON.stringify({ xpDelta: 120, source: 'arcade' })
  });
  assert.equal(postScoreRes.status, 201);
  const postScoreData = await postScoreRes.json();
  assert.ok(postScoreData.xp.arcadeXp >= 120, 'Arcade XP must accumulate');

  for (const filter of ['all', 'week', 'arcade']) {
    const lbRes = await fetch(`${BASE}/api/leaderboard?filter=${filter}`, {
      headers: { 'X-User-Id': 'verify-test-user' }
    });
    assert.equal(lbRes.status, 200);
    const lbData = await lbRes.json();
    assert.ok(lbData.entries.length >= 8, `Expected seeded leaderboard entries for ${filter}`);
    assert.ok(lbData.entries.some((e) => e.userId === 'verify-test-user'), 'Test user must appear in leaderboard');
  }

  // 6. Verify static built frontend is served
  const htmlRes = await fetch(`${BASE}/`);
  assert.equal(htmlRes.status, 200);
  const htmlText = await htmlRes.text();
  assert.ok(htmlText.includes('AKTU B.Tech CSE 1st Year'));

  console.log('ALL FULL-STACK VERIFICATION CHECKS PASSED!');
} finally {
  server.kill();
  try {
    const cleanupDb = new DatabaseSync('quiz.db');
    cleanupDb.prepare('DELETE FROM user_progress WHERE user_id = ?').run('verify-test-user');
    cleanupDb.prepare('DELETE FROM user_streaks WHERE user_id = ?').run('verify-test-user');
    cleanupDb.prepare('DELETE FROM user_settings WHERE user_id = ?').run('verify-test-user');
    cleanupDb.prepare('DELETE FROM leaderboard WHERE user_id = ?').run('verify-test-user');
    cleanupDb.prepare('DELETE FROM challenges WHERE challenger_name = ?').run('TestRunner');
    cleanupDb.close();
  } catch {
    // ignore cleanup error
  }
}
