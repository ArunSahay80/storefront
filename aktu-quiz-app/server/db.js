import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS, QUESTIONS } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '..', 'quiz.db');

export const db = new DatabaseSync(DB_PATH);

export function initDatabase() {
  // Migrate: older databases had an 'open_ended' question type and keyword columns.
  const existing = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'questions'")
    .get();
  if (existing && (!existing.sql.includes("'msq'") || !existing.sql.includes('tolerance'))) {
    db.exec('DROP TABLE questions');
  }

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL,
      color TEXT NOT NULL,
      icon TEXT NOT NULL,
      units_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      type TEXT NOT NULL CHECK(type IN ('mcq', 'msq', 'true_false', 'numerical')),
      topic TEXT NOT NULL,
      question TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      unit TEXT,
      tolerance REAL NOT NULL DEFAULT 0,
      explanation TEXT NOT NULL,
      FOREIGN KEY (subject_id) REFERENCES subjects(id)
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      mode TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      score_percent REAL NOT NULL,
      time_taken_seconds INTEGER NOT NULL,
      type_breakdown_json TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // Upsert subjects so metadata stays fresh
  const upsertSubject = db.prepare(`
    INSERT INTO subjects (id, code, name, short_name, description, color, icon, units_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      name = excluded.name,
      short_name = excluded.short_name,
      description = excluded.description,
      color = excluded.color,
      icon = excluded.icon,
      units_json = excluded.units_json
  `);

  for (const s of SUBJECTS) {
    upsertSubject.run(
      s.id,
      s.code,
      s.name,
      s.shortName,
      s.description,
      s.color,
      s.icon,
      JSON.stringify(s.units)
    );
  }

  // Remove obsolete subjects and sync question bank when seed data changes
  const activeSubjectIds = SUBJECTS.map((s) => s.id);
  const { calculusCount } = db
    .prepare("SELECT COUNT(*) AS calculusCount FROM questions WHERE subject_id = 'calculus'")
    .get();
  const { totalCount } = db
    .prepare('SELECT COUNT(*) AS totalCount FROM questions')
    .get();

  if (totalCount === 0 || calculusCount === 0 || totalCount !== QUESTIONS.length) {
    const insertQuestion = db.prepare(`
      INSERT INTO questions (
        subject_id, difficulty, type, topic, question,
        options_json, correct_answer, unit, tolerance, explanation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM questions');
      const placeholders = activeSubjectIds.map(() => '?').join(', ');
      db.prepare(`DELETE FROM subjects WHERE id NOT IN (${placeholders})`).run(
        ...activeSubjectIds
      );
      for (const q of QUESTIONS) {
        insertQuestion.run(
          q.subjectId,
          q.difficulty,
          q.type,
          q.topic,
          q.question,
          JSON.stringify(q.options || []),
          Array.isArray(q.correctAnswer)
            ? JSON.stringify(q.correctAnswer)
            : String(q.correctAnswer),
          q.unit || null,
          q.tolerance ?? 0,
          q.explanation
        );
      }
      db.exec('COMMIT');
      console.log(`Synced ${QUESTIONS.length} AKTU B.Tech 1st Year CSE questions.`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

export function evaluateAnswer(questionRow, userAnswer) {
  const type = questionRow.type;
  const base = {
    explanation: questionRow.explanation,
    unit: questionRow.unit || null
  };

  if (type === 'msq') {
    const correct = JSON.parse(questionRow.correct_answer);
    const selected = Array.isArray(userAnswer)
      ? userAnswer.map((a) => String(a).trim())
      : [];
    const correctSet = new Set(correct.map((a) => a.trim().toLowerCase()));
    const selectedSet = new Set(selected.map((a) => a.toLowerCase()));
    const isCorrect =
      selectedSet.size > 0 &&
      selectedSet.size === correctSet.size &&
      [...correctSet].every((a) => selectedSet.has(a));

    return { ...base, isCorrect, correctAnswer: correct };
  }

  if (type === 'numerical') {
    const raw = (userAnswer ?? '').toString().trim();
    const user = raw === '' ? NaN : Number(raw);
    const expected = Number(questionRow.correct_answer);
    const tolerance = questionRow.tolerance || 0;
    const isCorrect =
      Number.isFinite(user) && Math.abs(user - expected) <= tolerance + 1e-9;

    return {
      ...base,
      isCorrect,
      correctAnswer: questionRow.unit
        ? `${questionRow.correct_answer} ${questionRow.unit}`
        : questionRow.correct_answer
    };
  }

  // mcq and true_false: exact (case-insensitive) match
  const normalizedUser = (userAnswer ?? '').toString().trim();
  const isCorrect =
    normalizedUser.toLowerCase() === questionRow.correct_answer.trim().toLowerCase();

  return { ...base, isCorrect, correctAnswer: questionRow.correct_answer };
}
