import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  db,
  initDatabase,
  evaluateAnswer,
  recordQuestionOutcome,
  toggleBookmark,
  updateStreak,
  getProgressSnapshot,
  syncGuestProgress,
  getUserSettings,
  saveUserSettings,
  getUserXpSummary,
  awardLeaderboardXp,
  getLeaderboard,
  resetUserAllProgress
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

function getUserId(req) {
  const raw = (req.headers['x-user-id'] || req.query?.userId || 'default').toString().trim();
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return clean || 'default';
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function seededShuffle(items, seed) {
  const arr = [...items];
  let s = Math.abs(Number(seed) || 1) % 2147483647;
  if (s === 0) s = 1234567;
  const nextRand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function parseBadges(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sanitizeQuestionForClient(row, subjectMap, { deterministic = false } = {}) {
  const options = JSON.parse(row.options_json || '[]');
  const subj = subjectMap.get(row.subject_id);
  const shuffler = deterministic
    ? (list) => seededShuffle(list, row.id * 997 + 17)
    : shuffleArray;

  return {
    id: row.id,
    subjectId: row.subject_id,
    subjectName: subj ? subj.name : row.subject_id,
    subjectShortName: subj ? subj.short_name : row.subject_id,
    difficulty: row.difficulty,
    type: row.type,
    topic: row.topic,
    question: row.question,
    options: row.type === 'mcq' || row.type === 'msq' ? shuffler(options) : options,
    unit: row.unit || null,
    badges: parseBadges(row.badges_json)
  };
}

function formatAttemptRow(r) {
  return {
    id: r.id,
    subjectId: r.subject_id,
    subjectName: r.subject_name,
    mode: r.mode,
    quizMode: r.quiz_mode || 'practice',
    difficulty: r.difficulty,
    totalQuestions: r.total_questions,
    correctCount: r.correct_count,
    scorePercent: r.score_percent,
    timeTakenSeconds: r.time_taken_seconds,
    typeBreakdown: JSON.parse(r.type_breakdown_json || '{}'),
    answers: JSON.parse(r.answers_json || '[]'),
    createdAt: r.created_at
  };
}

function getQuestionsByIds(ids, subjectMap, { deterministic = true } = {}) {
  const uniqueOrder = [];
  const seen = new Set();
  for (const raw of ids) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && !seen.has(n)) {
      seen.add(n);
      uniqueOrder.push(n);
    }
  }
  if (uniqueOrder.length === 0) return [];

  const placeholders = uniqueOrder.map(() => '?').join(', ');
  const rows = db
    .prepare(`SELECT * FROM questions WHERE id IN (${placeholders})`)
    .all(...uniqueOrder);
  const rowMap = new Map(rows.map((r) => [r.id, r]));

  return uniqueOrder
    .map((id) => rowMap.get(id))
    .filter(Boolean)
    .map((row) => sanitizeQuestionForClient(row, subjectMap, { deterministic }));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/subjects', (req, res) => {
  try {
    const userId = getUserId(req);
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

    const progress = getProgressSnapshot(userId);

    const formatted = subjects.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      shortName: s.short_name,
      description: s.description,
      color: s.color,
      icon: s.icon,
      units: JSON.parse(s.units_json || '[]'),
      questionCounts: countMap[s.id] || { total: 0, Easy: 0, Medium: 0, Hard: 0 },
      masteredCount: progress.masteredBySubject[s.id] || 0,
      mistakeCount: progress.mistakesBySubject[s.id] || 0
    }));

    res.json({
      subjects: formatted,
      totalQuestionBank: totalQuestionsRow.total,
      summary: {
        totalAttempts: statsRow.totalAttempts,
        averageScore: Math.round(statsRow.averageScore * 10) / 10,
        bestScore: Math.round(statsRow.bestScore * 10) / 10
      },
      progress,
      xp: getUserXpSummary(userId),
      settings: getUserSettings(userId)
    });
  } catch (err) {
    console.error('Error fetching subjects:', err);
    res.status(500).json({ error: 'Failed to load subjects' });
  }
});

app.get('/api/questions', (req, res) => {
  try {
    const userId = getUserId(req);
    const {
      subjectId = 'mock',
      difficulty = 'All',
      count,
      ids,
      deterministic
    } = req.query;

    const subjectRows = db.prepare('SELECT * FROM subjects').all();
    const subjectMap = new Map(subjectRows.map((s) => [s.id, s]));

    // Explicit question ID list (Challenge Links / Mistake retry fallback)
    if (ids) {
      const idList = String(ids)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      const isDeterministic = deterministic === 'true' || deterministic === '1';
      const questions = getQuestionsByIds(idList, subjectMap, {
        deterministic: isDeterministic
      });
      if (questions.length === 0) {
        return res.status(404).json({ error: 'No matching questions found for the provided IDs.' });
      }
      const subj = subjectMap.get(subjectId);
      return res.json({
        mode: isDeterministic ? 'challenge' : 'custom',
        subjectId: subj ? subj.id : subjectId,
        subjectName: subj
          ? subj.name
          : subjectId === 'mistakes'
            ? 'Mistake Bank Retry'
            : subjectId === 'bookmarks'
              ? 'Bookmarked Questions'
              : 'Full Syllabus Mock Test',
        difficulty: difficulty || 'All',
        questions
      });
    }

    // Mistake Bank retry queue
    if (subjectId === 'mistakes') {
      const progress = getProgressSnapshot(userId);
      const questions = getQuestionsByIds(progress.mistakeBankIds, subjectMap, {
        deterministic: false
      });
      if (questions.length === 0) {
        return res.status(404).json({ error: 'Your Mistake Bank is currently empty!' });
      }
      return res.json({
        mode: 'mistakes',
        subjectId: 'mistakes',
        subjectName: 'Mistake Bank Retry',
        difficulty: 'All',
        questions: shuffleArray(questions)
      });
    }

    // Bookmarked questions review queue
    if (subjectId === 'bookmarks') {
      const progress = getProgressSnapshot(userId);
      const questions = getQuestionsByIds(progress.bookmarkedIds, subjectMap, {
        deterministic: false
      });
      if (questions.length === 0) {
        return res.status(404).json({ error: 'You have no bookmarked questions yet.' });
      }
      return res.json({
        mode: 'bookmarks',
        subjectId: 'bookmarks',
        subjectName: 'Bookmarked Questions',
        difficulty: 'All',
        questions
      });
    }

    const requestedCount = Math.max(
      1,
      Math.min(60, Number.parseInt(count, 10) || (subjectId === 'mock' ? 30 : 10))
    );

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
    const userId = getUserId(req);
    const { questionId, userAnswer, trackProgress = true } = req.body || {};
    if (!questionId) {
      return res.status(400).json({ error: 'questionId is required' });
    }

    const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(questionId);
    if (!row) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const result = evaluateAnswer(row, userAnswer);
    if (trackProgress) {
      recordQuestionOutcome(userId, row.id, result.isCorrect);
    }

    return res.json({
      questionId: row.id,
      type: row.type,
      ...result,
      progress: trackProgress ? getProgressSnapshot(userId) : undefined
    });
  } catch (err) {
    console.error('Error evaluating answer:', err);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

app.post('/api/evaluate/batch', (req, res) => {
  try {
    const userId = getUserId(req);
    const { items = [], trackProgress = true } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items array is required' });
    }

    const subjectRows = db.prepare('SELECT * FROM subjects').all();
    const subjectMap = new Map(subjectRows.map((s) => [s.id, s]));

    const results = [];
    const typeBreakdown = {
      mcq: { total: 0, correct: 0 },
      msq: { total: 0, correct: 0 },
      true_false: { total: 0, correct: 0 },
      numerical: { total: 0, correct: 0 }
    };
    let correctCount = 0;

    db.exec('BEGIN');
    try {
      for (const item of items) {
        const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(item.questionId);
        if (!row) continue;

        const evalResult = evaluateAnswer(row, item.userAnswer);
        if (trackProgress) {
          recordQuestionOutcome(userId, row.id, evalResult.isCorrect);
        }

        if (!typeBreakdown[row.type]) {
          typeBreakdown[row.type] = { total: 0, correct: 0 };
        }
        typeBreakdown[row.type].total += 1;
        if (evalResult.isCorrect) {
          correctCount += 1;
          typeBreakdown[row.type].correct += 1;
        }

        const subj = subjectMap.get(row.subject_id);
        results.push({
          questionId: row.id,
          subjectId: row.subject_id,
          subjectShortName: subj ? subj.short_name : row.subject_id,
          topic: row.topic,
          type: row.type,
          difficulty: row.difficulty,
          question: row.question,
          badges: parseBadges(row.badges_json),
          userAnswer: Array.isArray(item.userAnswer)
            ? item.userAnswer
            : (item.userAnswer ?? '').toString().trim(),
          correctAnswer: evalResult.correctAnswer,
          explanation: evalResult.explanation,
          keyFormula: evalResult.keyFormula,
          isCorrect: evalResult.isCorrect,
          timedOut: Boolean(item.timedOut)
        });
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const totalQuestions = results.length;
    const scorePercent =
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 1000) / 10
        : 0;

    return res.json({
      totalQuestions,
      correctCount,
      scorePercent,
      typeBreakdown,
      answers: results,
      progress: trackProgress ? getProgressSnapshot(userId) : undefined
    });
  } catch (err) {
    console.error('Error batch evaluating answers:', err);
    res.status(500).json({ error: 'Failed to evaluate exam answers' });
  }
});

app.get('/api/progress', (req, res) => {
  try {
    const userId = getUserId(req);
    res.json(getProgressSnapshot(userId));
  } catch (err) {
    console.error('Error loading progress:', err);
    res.status(500).json({ error: 'Failed to load progress' });
  }
});

app.post('/api/progress/bookmarks/toggle', (req, res) => {
  try {
    const userId = getUserId(req);
    const { questionId } = req.body || {};
    if (!questionId) {
      return res.status(400).json({ error: 'questionId is required' });
    }
    const { bookmarked } = toggleBookmark(userId, questionId);
    res.json({
      questionId: Number(questionId),
      bookmarked,
      progress: getProgressSnapshot(userId)
    });
  } catch (err) {
    console.error('Error toggling bookmark:', err);
    res.status(500).json({ error: 'Failed to toggle bookmark' });
  }
});

app.post('/api/progress/sync', (req, res) => {
  try {
    const userId = getUserId(req);
    const progress = syncGuestProgress(userId, req.body || {});
    res.json({ progress });
  } catch (err) {
    console.error('Error syncing progress:', err);
    res.status(500).json({ error: 'Failed to sync progress' });
  }
});

app.post('/api/progress/reset', (req, res) => {
  try {
    const userId = getUserId(req);
    const result = resetUserAllProgress(userId);
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error('Error resetting progress:', err);
    res.status(500).json({ error: 'Failed to reset progress' });
  }
});

app.get('/api/settings', (req, res) => {
  try {
    const userId = getUserId(req);
    res.json({ settings: getUserSettings(userId) });
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

app.put('/api/settings', (req, res) => {
  try {
    const userId = getUserId(req);
    const settings = saveUserSettings(userId, req.body || {});
    res.json({
      settings,
      leaderboard: getLeaderboard('all', userId),
      xp: getUserXpSummary(userId)
    });
  } catch (err) {
    console.error('Error saving settings:', err);
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

app.get('/api/leaderboard', (req, res) => {
  try {
    const userId = getUserId(req);
    const filter = ['all', 'week', 'arcade'].includes(req.query.filter)
      ? req.query.filter
      : 'all';
    const entries = getLeaderboard(filter, userId);
    res.json({
      filter,
      entries,
      xp: getUserXpSummary(userId)
    });
  } catch (err) {
    console.error('Error loading leaderboard:', err);
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

app.post('/api/leaderboard/score', (req, res) => {
  try {
    const userId = getUserId(req);
    const {
      xpDelta = 0,
      source = 'arcade',
      displayName,
      branch,
      avatarIcon,
      avatarColor,
      streak
    } = req.body || {};

    const xp = awardLeaderboardXp({
      userId,
      xpDelta,
      source: source === 'quiz' ? 'quiz' : 'arcade',
      displayName,
      branch,
      avatarIcon,
      avatarColor,
      streak
    });

    res.status(201).json({
      xp,
      entries: getLeaderboard(source === 'arcade' ? 'arcade' : 'all', userId)
    });
  } catch (err) {
    console.error('Error updating leaderboard score:', err);
    res.status(500).json({ error: 'Failed to record score' });
  }
});

app.get('/api/attempts', (_req, res) => {
  try {
    const rows = db
      .prepare('SELECT * FROM attempts ORDER BY id DESC LIMIT 100')
      .all();

    res.json({ attempts: rows.map(formatAttemptRow) });
  } catch (err) {
    console.error('Error loading attempts:', err);
    res.status(500).json({ error: 'Failed to load attempts' });
  }
});

app.post('/api/attempts', (req, res) => {
  try {
    const userId = getUserId(req);
    const {
      subjectId,
      subjectName,
      mode,
      quizMode = 'practice',
      difficulty,
      totalQuestions,
      correctCount,
      scorePercent,
      timeTakenSeconds,
      typeBreakdown,
      answers,
      trackProgress = true
    } = req.body || {};

    if (!subjectId || !subjectName || typeof totalQuestions !== 'number') {
      return res.status(400).json({ error: 'Invalid attempt payload' });
    }

    const info = db
      .prepare(`
        INSERT INTO attempts (
          subject_id, subject_name, mode, quiz_mode, difficulty,
          total_questions, correct_count, score_percent,
          time_taken_seconds, type_breakdown_json, answers_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        subjectId,
        subjectName,
        mode || 'subject',
        quizMode === 'exam' ? 'exam' : 'practice',
        difficulty || 'All',
        totalQuestions,
        correctCount || 0,
        Math.round((scorePercent || 0) * 10) / 10,
        Math.max(0, Math.round(timeTakenSeconds || 0)),
        JSON.stringify(typeBreakdown || {}),
        JSON.stringify(answers || [])
      );

    let xpEarned = 0;
    let xpSummary;
    if (trackProgress) {
      if (Array.isArray(answers) && answers.length > 0) {
        db.exec('BEGIN');
        try {
          for (const ans of answers) {
            if (ans && ans.questionId != null) {
              recordQuestionOutcome(userId, ans.questionId, Boolean(ans.isCorrect));
            }
          }
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
      }
      const streakAfter = updateStreak(userId);
      xpEarned = (Number(correctCount) || 0) * 10 + 25;
      xpSummary = awardLeaderboardXp({
        userId,
        xpDelta: xpEarned,
        source: 'quiz',
        streak: streakAfter.current
      });
    }

    const saved = db
      .prepare('SELECT * FROM attempts WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json({
      attempt: formatAttemptRow(saved),
      progress: trackProgress ? getProgressSnapshot(userId) : undefined,
      xpEarned: trackProgress ? xpEarned : 0,
      xp: xpSummary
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

app.post('/api/challenges', (req, res) => {
  try {
    const {
      subjectId,
      subjectName,
      difficulty = 'All',
      quizMode = 'exam',
      questionIds = [],
      challengerName = 'A Friend',
      challengerScore = 0,
      challengerCorrect = 0,
      totalQuestions = 0,
      timeTakenSeconds = 0
    } = req.body || {};

    const cleanIds = Array.isArray(questionIds)
      ? questionIds.map((id) => Number.parseInt(id, 10)).filter(Number.isFinite)
      : [];

    if (!subjectId || cleanIds.length === 0) {
      return res.status(400).json({ error: 'subjectId and questionIds are required' });
    }

    const id = crypto.randomBytes(4).toString('hex');
    const cleanName = String(challengerName || 'A Friend').trim().slice(0, 40) || 'A Friend';

    db.prepare(`
      INSERT INTO challenges (
        id, subject_id, subject_name, difficulty, quiz_mode,
        question_ids_json, challenger_name, challenger_score,
        challenger_correct, total_questions, time_taken_seconds
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      String(subjectId),
      String(subjectName || subjectId),
      String(difficulty || 'All'),
      quizMode === 'practice' ? 'practice' : 'exam',
      JSON.stringify(cleanIds),
      cleanName,
      Math.round(Number(challengerScore || 0) * 10) / 10,
      Number(challengerCorrect || 0),
      Number(totalQuestions || cleanIds.length),
      Math.max(0, Math.round(Number(timeTakenSeconds || 0)))
    );

    const query = new URLSearchParams({
      challenge: 'true',
      cid: id,
      subject: String(subjectId),
      qIds: cleanIds.join(','),
      challengerScore: String(Math.round(Number(challengerScore || 0) * 10) / 10),
      challengerName: cleanName,
      total: String(Number(totalQuestions || cleanIds.length)),
      mode: quizMode === 'practice' ? 'practice' : 'exam'
    });

    res.status(201).json({
      challengeId: id,
      sharePath: `/?${query.toString()}`,
      questionIds: cleanIds
    });
  } catch (err) {
    console.error('Error creating challenge:', err);
    res.status(500).json({ error: 'Failed to create challenge link' });
  }
});

app.get('/api/challenges/:id', (req, res) => {
  try {
    const { id } = req.params;
    const row = db.prepare('SELECT * FROM challenges WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    const subjectRows = db.prepare('SELECT * FROM subjects').all();
    const subjectMap = new Map(subjectRows.map((s) => [s.id, s]));
    const questionIds = JSON.parse(row.question_ids_json || '[]');
    const questions = getQuestionsByIds(questionIds, subjectMap, {
      deterministic: true
    });

    res.json({
      challenge: {
        id: row.id,
        subjectId: row.subject_id,
        subjectName: row.subject_name,
        difficulty: row.difficulty,
        quizMode: row.quiz_mode,
        challengerName: row.challenger_name,
        challengerScore: row.challenger_score,
        challengerCorrect: row.challenger_correct,
        totalQuestions: row.total_questions,
        timeTakenSeconds: row.time_taken_seconds,
        createdAt: row.created_at
      },
      questions
    });
  } catch (err) {
    console.error('Error loading challenge:', err);
    res.status(500).json({ error: 'Failed to load challenge' });
  }
});

app.get('/api/analytics', (_req, res) => {
  try {
    const subjects = db
      .prepare('SELECT id, name, short_name FROM subjects ORDER BY rowid ASC')
      .all();
    const subjectShortMap = new Map(subjects.map((s) => [s.id, s.short_name]));
    subjectShortMap.set('mock', 'Full Mock');
    subjectShortMap.set('mistakes', 'Mistakes Retry');
    subjectShortMap.set('bookmarks', 'Bookmarks');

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
        quizMode: a.quiz_mode || 'practice',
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
