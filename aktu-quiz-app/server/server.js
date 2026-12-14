import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, evaluateAnswer } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sanitizeQuestionForClient(row, subjectMap) {
  const options = JSON.parse(row.options_json || '[]');
  const subj = subjectMap.get(row.subject_id);
  return {
    id: row.id,
    subjectId: row.subject_id,
    subjectName: subj ? subj.name : row.subject_id,
    subjectShortName: subj ? subj.short_name : row.subject_id,
    difficulty: row.difficulty,
    type: row.type,
    topic: row.topic,
    question: row.question,
    options: row.type === 'mcq' || row.type === 'msq' ? shuffleArray(options) : options,
    unit: row.unit || null
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/subjects', (_req, res) => {
  try {
    const subjects = db.prepare('SELECT * FROM subjects ORDER BY rowid ASC').all();
    const counts = db
      .prepare(`
        SELECT subject_id, difficulty, COUNT(*) AS cnt
        FROM questions
        GROUP BY subject_id, difficulty
      `)
      .all();

    const countMap = {};
    for (const c of counts) {
      if (!countMap[c.subject_id]) {
        countMap[c.subject_id] = { total: 0, Easy: 0, Medium: 0, Hard: 0 };
      }
      countMap[c.subject_id][c.difficulty] = c.cnt;
      countMap[c.subject_id].total += c.cnt;
    }

    const totalQuestionsRow = db.prepare('SELECT COUNT(*) AS total FROM questions').get();
    const statsRow = db
      .prepare(`
        SELECT
          COUNT(*) AS totalAttempts,
          COALESCE(AVG(score_percent), 0) AS averageScore,
          COALESCE(MAX(score_percent), 0) AS bestScore
        FROM attempts
      `)
      .get();

    const formatted = subjects.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      shortName: s.short_name,
      description: s.description,
      color: s.color,
      icon: s.icon,
      units: JSON.parse(s.units_json || '[]'),
      questionCounts: countMap[s.id] || { total: 0, Easy: 0, Medium: 0, Hard: 0 }
    }));

    res.json({
      subjects: formatted,
      totalQuestionBank: totalQuestionsRow.total,
      summary: {
        totalAttempts: statsRow.totalAttempts,
        averageScore: Math.round(statsRow.averageScore * 10) / 10,
        bestScore: Math.round(statsRow.bestScore * 10) / 10
      }
    });
  } catch (err) {
    console.error('Error fetching subjects:', err);
    res.status(500).json({ error: 'Failed to load subjects' });
  }
});

app.get('/api/questions', (req, res) => {
  try {
    const { subjectId = 'mock', difficulty = 'All', count } = req.query;
    const requestedCount = Math.max(
      1,
      Math.min(60, Number.parseInt(count, 10) || (subjectId === 'mock' ? 30 : 10))
    );

    const subjectRows = db.prepare('SELECT * FROM subjects').all();
    const subjectMap = new Map(subjectRows.map((s) => [s.id, s]));

    const hasDifficulty = ['Easy', 'Medium', 'Hard'].includes(difficulty);

    if (subjectId === 'mock') {
      // Pull a balanced randomized mix across all 6 subjects
      const perSubjectTarget = Math.floor(requestedCount / subjectRows.length);
      const selected = [];
      const selectedIds = new Set();

      for (const subj of subjectRows) {
        const sql = hasDifficulty
          ? 'SELECT * FROM questions WHERE subject_id = ? AND difficulty = ?'
          : 'SELECT * FROM questions WHERE subject_id = ?';
        const rows = hasDifficulty
          ? db.prepare(sql).all(subj.id, difficulty)
          : db.prepare(sql).all(subj.id);

        const picked = shuffleArray(rows).slice(0, Math.max(1, perSubjectTarget));
        for (const q of picked) {
          if (!selectedIds.has(q.id)) {
            selected.push(q);
            selectedIds.add(q.id);
          }
        }
      }

      if (selected.length < requestedCount) {
        const poolSql = hasDifficulty
          ? 'SELECT * FROM questions WHERE difficulty = ?'
          : 'SELECT * FROM questions';
        const pool = hasDifficulty
          ? db.prepare(poolSql).all(difficulty)
          : db.prepare(poolSql).all();

        for (const q of shuffleArray(pool)) {
          if (selected.length >= requestedCount) break;
          if (!selectedIds.has(q.id)) {
            selected.push(q);
            selectedIds.add(q.id);
          }
        }
      }

      const finalQuestions = shuffleArray(selected)
        .slice(0, requestedCount)
        .map((q) => sanitizeQuestionForClient(q, subjectMap));

      return res.json({
        mode: 'mock',
        subjectId: 'mock',
        subjectName: 'Full Syllabus Mock Test',
        difficulty: hasDifficulty ? difficulty : 'All',
        questions: finalQuestions
      });
    }

    const subj = subjectMap.get(subjectId);
    if (!subj) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const sql = hasDifficulty
      ? 'SELECT * FROM questions WHERE subject_id = ? AND difficulty = ?'
      : 'SELECT * FROM questions WHERE subject_id = ?';
    const rows = hasDifficulty
      ? db.prepare(sql).all(subjectId, difficulty)
      : db.prepare(sql).all(subjectId);

    const selected = shuffleArray(rows).slice(0, requestedCount);

    return res.json({
      mode: 'subject',
      subjectId: subj.id,
      subjectName: subj.name,
      difficulty: hasDifficulty ? difficulty : 'All',
      questions: selected.map((q) => sanitizeQuestionForClient(q, subjectMap))
    });
  } catch (err) {
    console.error('Error fetching questions:', err);
    res.status(500).json({ error: 'Failed to load questions' });
  }
});

app.post('/api/evaluate', (req, res) => {
  try {
    const { questionId, userAnswer } = req.body || {};
    if (!questionId) {
      return res.status(400).json({ error: 'questionId is required' });
    }

    const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(questionId);
    if (!row) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const result = evaluateAnswer(row, userAnswer);
    return res.json({
      questionId: row.id,
      type: row.type,
      ...result
    });
  } catch (err) {
    console.error('Error evaluating answer:', err);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

app.get('/api/attempts', (_req, res) => {
  try {
    const rows = db
      .prepare('SELECT * FROM attempts ORDER BY id DESC LIMIT 100')
      .all();

    const attempts = rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      subjectName: r.subject_name,
      mode: r.mode,
      difficulty: r.difficulty,
      totalQuestions: r.total_questions,
      correctCount: r.correct_count,
      scorePercent: r.score_percent,
      timeTakenSeconds: r.time_taken_seconds,
      typeBreakdown: JSON.parse(r.type_breakdown_json || '{}'),
      answers: JSON.parse(r.answers_json || '[]'),
      createdAt: r.created_at
    }));

    res.json({ attempts });
  } catch (err) {
    console.error('Error loading attempts:', err);
    res.status(500).json({ error: 'Failed to load attempts' });
  }
});

app.post('/api/attempts', (req, res) => {
  try {
    const {
      subjectId,
      subjectName,
      mode,
      difficulty,
      totalQuestions,
      correctCount,
      scorePercent,
      timeTakenSeconds,
      typeBreakdown,
      answers
    } = req.body || {};

    if (!subjectId || !subjectName || typeof totalQuestions !== 'number') {
      return res.status(400).json({ error: 'Invalid attempt payload' });
    }

    const info = db
      .prepare(`
        INSERT INTO attempts (
          subject_id, subject_name, mode, difficulty,
          total_questions, correct_count, score_percent,
          time_taken_seconds, type_breakdown_json, answers_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        subjectId,
        subjectName,
        mode || 'subject',
        difficulty || 'All',
        totalQuestions,
        correctCount || 0,
        Math.round((scorePercent || 0) * 10) / 10,
        Math.max(0, Math.round(timeTakenSeconds || 0)),
        JSON.stringify(typeBreakdown || {}),
        JSON.stringify(answers || [])
      );

    const saved = db
      .prepare('SELECT * FROM attempts WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json({
      attempt: {
        id: saved.id,
        subjectId: saved.subject_id,
        subjectName: saved.subject_name,
        mode: saved.mode,
        difficulty: saved.difficulty,
        totalQuestions: saved.total_questions,
        correctCount: saved.correct_count,
        scorePercent: saved.score_percent,
        timeTakenSeconds: saved.time_taken_seconds,
        typeBreakdown: JSON.parse(saved.type_breakdown_json || '{}'),
        answers: JSON.parse(saved.answers_json || '[]'),
        createdAt: saved.created_at
      }
    });
  } catch (err) {
    console.error('Error saving attempt:', err);
    res.status(500).json({ error: 'Failed to save attempt' });
  }
});

app.delete('/api/attempts/:id', (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid attempt ID' });
    }
    db.prepare('DELETE FROM attempts WHERE id = ?').run(id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Error deleting attempt:', err);
    res.status(500).json({ error: 'Failed to delete attempt' });
  }
});

app.get('/api/analytics', (_req, res) => {
  try {
    const subjects = db.prepare('SELECT id, name, short_name FROM subjects ORDER BY rowid ASC').all();
    const subjectShortMap = new Map(subjects.map((s) => [s.id, s.short_name]));
    subjectShortMap.set('mock', 'Full Mock');

    const attempts = db.prepare('SELECT * FROM attempts ORDER BY id ASC').all();

    const totalAttempts = attempts.length;
    const averageScore =
      totalAttempts > 0
        ? Math.round(
            (attempts.reduce((acc, a) => acc + a.score_percent, 0) / totalAttempts) * 10
          ) / 10
        : 0;
    const bestScore =
      totalAttempts > 0
        ? Math.round(Math.max(...attempts.map((a) => a.score_percent)) * 10) / 10
        : 0;
    const totalQuestionsAnswered = attempts.reduce(
      (acc, a) => acc + a.total_questions,
      0
    );

    const bySubjectBuckets = {};
    for (const s of subjects) {
      bySubjectBuckets[s.id] = {
        subjectId: s.id,
        subjectName: s.name,
        shortName: s.short_name,
        attempts: 0,
        totalScore: 0,
        bestScore: 0
      };
    }
    bySubjectBuckets.mock = {
      subjectId: 'mock',
      subjectName: 'Full Syllabus Mock Test',
      shortName: 'Full Mock',
      attempts: 0,
      totalScore: 0,
      bestScore: 0
    };

    const progression = attempts.map((a, idx) => {
      const bucket = bySubjectBuckets[a.subject_id];
      if (bucket) {
        bucket.attempts += 1;
        bucket.totalScore += a.score_percent;
        bucket.bestScore = Math.max(bucket.bestScore, a.score_percent);
      }

      const shortName = subjectShortMap.get(a.subject_id) || a.subject_name;
      return {
        id: a.id,
        attemptLabel: `#${idx + 1} ${shortName}`,
        attemptNumber: idx + 1,
        subjectId: a.subject_id,
        shortName,
        subjectName: a.subject_name,
        scorePercent: a.score_percent,
        correctCount: a.correct_count,
        totalQuestions: a.total_questions,
        difficulty: a.difficulty,
        createdAt: a.created_at
      };
    });

    const bySubject = Object.values(bySubjectBuckets).map((b) => ({
      subjectId: b.subjectId,
      subjectName: b.subjectName,
      shortName: b.shortName,
      attempts: b.attempts,
      averageScore:
        b.attempts > 0 ? Math.round((b.totalScore / b.attempts) * 10) / 10 : 0,
      bestScore: Math.round(b.bestScore * 10) / 10
    }));

    res.json({
      summary: {
        totalAttempts,
        averageScore,
        bestScore,
        totalQuestionsAnswered
      },
      bySubject,
      progression
    });
  } catch (err) {
    console.error('Error computing analytics:', err);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AKTU Quiz API server running locally: http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const iface of Object.values(nets)) {
    for (const addr of iface || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        console.log(`Access from other devices on same Wi-Fi: http://${addr.address}:${PORT}`);
      }
    }
  }
});
