import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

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

  // 4. Verify MSQ and numerical evaluation
  const progRes = await fetch(
    `${BASE}/api/questions?subjectId=programming&difficulty=All&count=20`
  );
  const progData = await progRes.json();
  assert.ok(progData.questions.every((q) => q.type !== 'open_ended'), 'No open-ended questions');

  const msqQ = progData.questions.find((q) => q.type === 'msq' && q.topic === 'Python Data Structures');
  assert.ok(msqQ, 'Expected Python mutability MSQ');
  const evalPost = (questionId, userAnswer) =>
    fetch(`${BASE}/api/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, userAnswer })
    }).then((r) => r.json());

  const msqPass = await evalPost(msqQ.id, ['list', 'dict', 'set']);
  assert.equal(msqPass.isCorrect, true);
  assert.deepEqual([...msqPass.correctAnswer].sort(), ['dict', 'list', 'set']);
  assert.equal((await evalPost(msqQ.id, ['list', 'dict'])).isCorrect, false, 'partial must fail');
  assert.equal((await evalPost(msqQ.id, ['list', 'dict', 'set', 'tuple'])).isCorrect, false);

  const numQ = progData.questions.find((q) => q.type === 'numerical' && q.topic === 'Python Basics');
  assert.ok(numQ, 'Expected Python numerical question');
  assert.equal((await evalPost(numQ.id, '6')).isCorrect, true);
  assert.equal((await evalPost(numQ.id, '7')).isCorrect, false);
  assert.equal((await evalPost(numQ.id, '')).isCorrect, false);

  // 5. Verify Attempt Persistence + Analytics + Cleanup
  const createAttemptRes = await fetch(`${BASE}/api/attempts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subjectId: 'electronics',
      subjectName: 'Fundamentals of Electronics Engineering',
      mode: 'subject',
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
  const { attempt } = await createAttemptRes.json();
  assert.equal(attempt.scorePercent, 80);

  const analyticsRes = await fetch(`${BASE}/api/analytics`);
  const analyticsData = await analyticsRes.json();
  assert.ok(analyticsData.summary.totalAttempts >= 1);
  assert.ok(analyticsData.progression.some((p) => p.id === attempt.id));

  await fetch(`${BASE}/api/attempts/${attempt.id}`, { method: 'DELETE' });

  // 6. Verify static built frontend is served
  const htmlRes = await fetch(`${BASE}/`);
  assert.equal(htmlRes.status, 200);
  const htmlText = await htmlRes.text();
  assert.ok(htmlText.includes('AKTU B.Tech CSE 1st Year'));

  console.log('ALL FULL-STACK VERIFICATION CHECKS PASSED!');
} finally {
  server.kill();
}
