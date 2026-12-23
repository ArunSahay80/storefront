import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS, QUESTIONS } from './seedData.js';
import { QUESTION_META } from './questionMeta.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '..', 'quiz.db');

export const db = new DatabaseSync(DB_PATH);

export function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousDateString(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateString(dt);
}

function ensureColumn(tableName, columnName, definitionSql) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definitionSql}`);
  }
}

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
      badges_json TEXT NOT NULL DEFAULT '[]',
      key_formula TEXT,
      FOREIGN KEY (subject_id) REFERENCES subjects(id)
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      mode TEXT NOT NULL,
      quiz_mode TEXT NOT NULL DEFAULT 'practice',
      difficulty TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      score_percent REAL NOT NULL,
      time_taken_seconds INTEGER NOT NULL,
      type_breakdown_json TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      user_id TEXT NOT NULL DEFAULT 'default',
      question_id INTEGER NOT NULL,
      is_mastered INTEGER NOT NULL DEFAULT 0,
      in_mistake_bank INTEGER NOT NULL DEFAULT 0,
      is_bookmarked INTEGER NOT NULL DEFAULT 0,
      attempts_count INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      last_answered_at TEXT,
      PRIMARY KEY (user_id, question_id),
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_streaks (
      user_id TEXT PRIMARY KEY,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      active_dates_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'All',
      quiz_mode TEXT NOT NULL DEFAULT 'exam',
      question_ids_json TEXT NOT NULL,
      challenger_name TEXT NOT NULL DEFAULT 'A Friend',
      challenger_score REAL NOT NULL DEFAULT 0,
      challenger_correct INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL DEFAULT 0,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL DEFAULT 'AKTU_Coder_101',
      avatar_icon TEXT NOT NULL DEFAULT 'Code2',
      avatar_color TEXT NOT NULL DEFAULT 'indigo',
      branch TEXT NOT NULL DEFAULT 'CSE',
      dark_mode INTEGER NOT NULL DEFAULT 0,
      sound_enabled INTEGER NOT NULL DEFAULT 1,
      default_quiz_mode TEXT NOT NULL DEFAULT 'practice',
      default_timer_seconds INTEGER NOT NULL DEFAULT 60,
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS leaderboard (
      user_id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'CSE',
      avatar_icon TEXT NOT NULL DEFAULT 'Code2',
      avatar_color TEXT NOT NULL DEFAULT 'indigo',
      streak INTEGER NOT NULL DEFAULT 0,
      total_xp INTEGER NOT NULL DEFAULT 0,
      weekly_xp INTEGER NOT NULL DEFAULT 0,
      arcade_xp INTEGER NOT NULL DEFAULT 0,
      is_seed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  // Safe migrations for existing databases
  ensureColumn('questions', 'badges_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn('questions', 'key_formula', 'TEXT');
  ensureColumn('attempts', 'quiz_mode', "TEXT NOT NULL DEFAULT 'practice'");

  // Seed realistic AKTU students on the leaderboard so it looks active immediately
  const SEED_STUDENTS = [
    { id: 'seed_1', name: 'Ananya_Verma', branch: 'CSE', icon: 'Sparkles', color: 'violet', streak: 14, totalXp: 2840, weeklyXp: 680, arcadeXp: 1120 },
    { id: 'seed_2', name: 'Rohan_Bitwise', branch: 'CS-AI', icon: 'Cpu', color: 'indigo', streak: 11, totalXp: 2490, weeklyXp: 720, arcadeXp: 980 },
    { id: 'seed_3', name: 'Priya_Sharma', branch: 'IT', icon: 'Zap', color: 'emerald', streak: 9, totalXp: 2180, weeklyXp: 540, arcadeXp: 860 },
    { id: 'seed_4', name: 'Karan_Stack', branch: 'CSE', icon: 'Terminal', color: 'cyan', streak: 7, totalXp: 1840, weeklyXp: 610, arcadeXp: 740 },
    { id: 'seed_5', name: 'Sneha_OpAmp', branch: 'ECE', icon: 'Rocket', color: 'amber', streak: 6, totalXp: 1590, weeklyXp: 420, arcadeXp: 520 },
    { id: 'seed_6', name: 'Dev_Euler', branch: 'CS-AI', icon: 'Code2', color: 'rose', streak: 5, totalXp: 1310, weeklyXp: 390, arcadeXp: 610 },
    { id: 'seed_7', name: 'Ishaan_Py', branch: 'CSE', icon: 'Flame', color: 'indigo', streak: 4, totalXp: 1020, weeklyXp: 310, arcadeXp: 450 },
    { id: 'seed_8', name: 'Meera_Logic', branch: 'IT', icon: 'Shield', color: 'teal', streak: 3, totalXp: 780, weeklyXp: 240, arcadeXp: 320 }
  ];

  const insertSeed = db.prepare(`
    INSERT OR IGNORE INTO leaderboard (
      user_id, display_name, branch, avatar_icon, avatar_color,
      streak, total_xp, weekly_xp, arcade_xp, is_seed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const st of SEED_STUDENTS) {
    insertSeed.run(
      st.id,
      st.name,
      st.branch,
      st.icon,
      st.color,
      st.streak,
      st.totalXp,
      st.weeklyXp,
      st.arcadeXp
    );
  }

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
        options_json, correct_answer, unit, tolerance, explanation,
        badges_json, key_formula
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM questions');
      const placeholders = activeSubjectIds.map(() => '?').join(', ');
      db.prepare(`DELETE FROM subjects WHERE id NOT IN (${placeholders})`).run(
        ...activeSubjectIds
      );
      QUESTIONS.forEach((q, idx) => {
        const meta = QUESTION_META[idx + 1] || {};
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
          q.explanation,
          JSON.stringify(q.badges || meta.badges || []),
          q.keyFormula || meta.keyFormula || null
        );
      });
      db.exec('COMMIT');
      console.log(`Synced ${QUESTIONS.length} AKTU B.Tech 1st Year CSE questions.`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  } else {
    // Preserve existing question IDs while keeping badges/key_formula synced
    const updateMeta = db.prepare(`
      UPDATE questions
      SET badges_json = ?, key_formula = ?
      WHERE subject_id = ? AND question = ?
    `);
    db.exec('BEGIN');
    try {
      QUESTIONS.forEach((q, idx) => {
        const meta = QUESTION_META[idx + 1] || {};
        const badges = q.badges || meta.badges || [];
        const keyFormula = q.keyFormula || meta.keyFormula || null;
        updateMeta.run(JSON.stringify(badges), keyFormula, q.subjectId, q.question);
      });
      db.exec('COMMIT');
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
    keyFormula: questionRow.key_formula || null,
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

export function recordQuestionOutcome(userId = 'default', questionId, isCorrect) {
  const qId = Number(questionId);
  if (!Number.isFinite(qId)) return;
  const exists = db.prepare('SELECT id FROM questions WHERE id = ?').get(qId);
  if (!exists) return;

  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT * FROM user_progress WHERE user_id = ? AND question_id = ?')
    .get(userId, qId);

  if (!existing) {
    db.prepare(`
      INSERT INTO user_progress (
        user_id, question_id, is_mastered, in_mistake_bank,
        is_bookmarked, attempts_count, correct_count, last_answered_at
      ) VALUES (?, ?, ?, ?, 0, 1, ?, ?)
    `).run(userId, qId, isCorrect ? 1 : 0, isCorrect ? 0 : 1, isCorrect ? 1 : 0, now);
    return;
  }

  // Answering correctly masters the question and clears it from the mistake bank.
  // Answering incorrectly puts it into the mistake bank (until retried correctly).
  const isMastered = isCorrect ? 1 : existing.is_mastered;
  const inMistakeBank = isCorrect ? 0 : 1;

  db.prepare(`
    UPDATE user_progress
    SET is_mastered = ?,
        in_mistake_bank = ?,
        attempts_count = attempts_count + 1,
        correct_count = correct_count + ?,
        last_answered_at = ?
    WHERE user_id = ? AND question_id = ?
  `).run(isMastered, inMistakeBank, isCorrect ? 1 : 0, now, userId, qId);
}

export function toggleBookmark(userId = 'default', questionId) {
  const qId = Number(questionId);
  if (!Number.isFinite(qId)) return { bookmarked: false };
  const exists = db.prepare('SELECT id FROM questions WHERE id = ?').get(qId);
  if (!exists) return { bookmarked: false };

  const existing = db
    .prepare('SELECT is_bookmarked FROM user_progress WHERE user_id = ? AND question_id = ?')
    .get(userId, qId);

  if (!existing) {
    db.prepare(`
      INSERT INTO user_progress (user_id, question_id, is_bookmarked)
      VALUES (?, ?, 1)
    `).run(userId, qId);
    return { bookmarked: true };
  }

  const nextVal = existing.is_bookmarked ? 0 : 1;
  db.prepare(`
    UPDATE user_progress
    SET is_bookmarked = ?
    WHERE user_id = ? AND question_id = ?
  `).run(nextVal, userId, qId);
  return { bookmarked: Boolean(nextVal) };
}

export function updateStreak(userId = 'default', referenceDateStr = null) {
  const today = referenceDateStr || getLocalDateString();
  const yesterday = getPreviousDateString(today);

  const row = db
    .prepare('SELECT * FROM user_streaks WHERE user_id = ?')
    .get(userId);

  if (!row) {
    db.prepare(`
      INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_active_date, active_dates_json)
      VALUES (?, 1, 1, ?, ?)
    `).run(userId, today, JSON.stringify([today]));
    return {
      current: 1,
      longest: 1,
      lastActiveDate: today,
      activeToday: true
    };
  }

  let activeDates = [];
  try {
    activeDates = JSON.parse(row.active_dates_json || '[]');
  } catch {
    activeDates = [];
  }
  if (!activeDates.includes(today)) {
    activeDates.push(today);
    if (activeDates.length > 90) activeDates = activeDates.slice(-90);
  }

  let current = row.current_streak || 0;
  let longest = row.longest_streak || 0;

  if (row.last_active_date === today) {
    current = Math.max(1, current);
  } else if (row.last_active_date === yesterday) {
    current += 1;
  } else {
    current = 1;
  }

  longest = Math.max(longest, current);

  db.prepare(`
    UPDATE user_streaks
    SET current_streak = ?,
        longest_streak = ?,
        last_active_date = ?,
        active_dates_json = ?
    WHERE user_id = ?
  `).run(current, longest, today, JSON.stringify(activeDates), userId);

  return {
    current,
    longest,
    lastActiveDate: today,
    activeToday: true
  };
}

export function getStreak(userId = 'default') {
  const today = getLocalDateString();
  const yesterday = getPreviousDateString(today);
  const row = db
    .prepare('SELECT * FROM user_streaks WHERE user_id = ?')
    .get(userId);

  if (!row) {
    return {
      current: 0,
      longest: 0,
      lastActiveDate: null,
      activeToday: false,
      activeDates: []
    };
  }

  const isAlive = row.last_active_date === today || row.last_active_date === yesterday;
  let activeDates = [];
  try {
    activeDates = JSON.parse(row.active_dates_json || '[]');
  } catch {
    activeDates = [];
  }

  return {
    current: isAlive ? row.current_streak : 0,
    longest: row.longest_streak || 0,
    lastActiveDate: row.last_active_date || null,
    activeToday: row.last_active_date === today,
    activeDates
  };
}

export function getProgressSnapshot(userId = 'default') {
  const rows = db
    .prepare(`
      SELECT p.question_id, p.is_mastered, p.in_mistake_bank, p.is_bookmarked, q.subject_id
      FROM user_progress p
      JOIN questions q ON q.id = p.question_id
      WHERE p.user_id = ?
    `)
    .all(userId);

  const mistakeBankIds = [];
  const masteredIds = [];
  const bookmarkedIds = [];
  const masteredBySubject = {};
  const mistakesBySubject = {};

  for (const r of rows) {
    if (r.in_mistake_bank) {
      mistakeBankIds.push(r.question_id);
      mistakesBySubject[r.subject_id] = (mistakesBySubject[r.subject_id] || 0) + 1;
    }
    if (r.is_mastered) {
      masteredIds.push(r.question_id);
      masteredBySubject[r.subject_id] = (masteredBySubject[r.subject_id] || 0) + 1;
    }
    if (r.is_bookmarked) {
      bookmarkedIds.push(r.question_id);
    }
  }

  return {
    mistakeBankIds,
    masteredIds,
    bookmarkedIds,
    masteredBySubject,
    mistakesBySubject,
    streak: getStreak(userId)
  };
}

export function syncGuestProgress(userId = 'default', payload = {}) {
  const {
    mistakeBankIds = [],
    masteredIds = [],
    bookmarkedIds = []
  } = payload || {};

  const validIds = new Set(
    db.prepare('SELECT id FROM questions').all().map((r) => r.id)
  );

  db.exec('BEGIN');
  try {
    const upsertFlag = (qId, column, value) => {
      if (!validIds.has(Number(qId))) return;
      const existing = db
        .prepare('SELECT question_id FROM user_progress WHERE user_id = ? AND question_id = ?')
        .get(userId, Number(qId));
      if (!existing) {
        db.prepare(`
          INSERT INTO user_progress (user_id, question_id, ${column})
          VALUES (?, ?, ?)
        `).run(userId, Number(qId), value ? 1 : 0);
      } else {
        db.prepare(`
          UPDATE user_progress
          SET ${column} = ?
          WHERE user_id = ? AND question_id = ?
        `).run(value ? 1 : 0, userId, Number(qId));
      }
    };

    for (const id of masteredIds) upsertFlag(id, 'is_mastered', true);
    for (const id of mistakeBankIds) {
      if (!masteredIds.includes(id)) {
        upsertFlag(id, 'in_mistake_bank', true);
      }
    }
    for (const id of bookmarkedIds) upsertFlag(id, 'is_bookmarked', true);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getProgressSnapshot(userId);
}

export function getUserSettings(userId = 'default') {
  const row = db
    .prepare('SELECT * FROM user_settings WHERE user_id = ?')
    .get(userId);

  if (!row) {
    return {
      displayName: 'AKTU_Coder_101',
      avatarIcon: 'Code2',
      avatarColor: 'indigo',
      branch: 'CSE',
      darkMode: false,
      soundEnabled: true,
      defaultQuizMode: 'practice',
      defaultTimerSeconds: 60
    };
  }

  return {
    displayName: row.display_name,
    avatarIcon: row.avatar_icon,
    avatarColor: row.avatar_color,
    branch: row.branch,
    darkMode: Boolean(row.dark_mode),
    soundEnabled: Boolean(row.sound_enabled),
    defaultQuizMode: row.default_quiz_mode === 'exam' ? 'exam' : 'practice',
    defaultTimerSeconds: Number(row.default_timer_seconds) || 60
  };
}

export function saveUserSettings(userId = 'default', patch = {}) {
  const current = getUserSettings(userId);
  const validBranches = ['CSE', 'CS-AI', 'IT', 'ECE'];
  const validIcons = ['Code2', 'Cpu', 'Rocket', 'Sparkles', 'Terminal', 'Zap', 'Flame', 'Shield'];
  const validColors = ['indigo', 'violet', 'emerald', 'cyan', 'amber', 'rose', 'teal'];
  const validTimers = [30, 45, 60, 90];

  const next = {
    displayName:
      patch.displayName !== undefined
        ? String(patch.displayName).trim().slice(0, 32) || 'AKTU_Coder_101'
        : current.displayName,
    avatarIcon: validIcons.includes(patch.avatarIcon) ? patch.avatarIcon : current.avatarIcon,
    avatarColor: validColors.includes(patch.avatarColor) ? patch.avatarColor : current.avatarColor,
    branch: validBranches.includes(patch.branch) ? patch.branch : current.branch,
    darkMode: patch.darkMode !== undefined ? Boolean(patch.darkMode) : current.darkMode,
    soundEnabled:
      patch.soundEnabled !== undefined ? Boolean(patch.soundEnabled) : current.soundEnabled,
    defaultQuizMode:
      patch.defaultQuizMode === 'exam' || patch.defaultQuizMode === 'practice'
        ? patch.defaultQuizMode
        : current.defaultQuizMode,
    defaultTimerSeconds: validTimers.includes(Number(patch.defaultTimerSeconds))
      ? Number(patch.defaultTimerSeconds)
      : current.defaultTimerSeconds
  };

  db.prepare(`
    INSERT INTO user_settings (
      user_id, display_name, avatar_icon, avatar_color, branch,
      dark_mode, sound_enabled, default_quiz_mode, default_timer_seconds, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
    ON CONFLICT(user_id) DO UPDATE SET
      display_name = excluded.display_name,
      avatar_icon = excluded.avatar_icon,
      avatar_color = excluded.avatar_color,
      branch = excluded.branch,
      dark_mode = excluded.dark_mode,
      sound_enabled = excluded.sound_enabled,
      default_quiz_mode = excluded.default_quiz_mode,
      default_timer_seconds = excluded.default_timer_seconds,
      updated_at = datetime('now', 'localtime')
  `).run(
    userId,
    next.displayName,
    next.avatarIcon,
    next.avatarColor,
    next.branch,
    next.darkMode ? 1 : 0,
    next.soundEnabled ? 1 : 0,
    next.defaultQuizMode,
    next.defaultTimerSeconds
  );

  // Also keep the user's leaderboard profile in sync if present
  const existingLb = db
    .prepare('SELECT user_id FROM leaderboard WHERE user_id = ?')
    .get(userId);
  if (existingLb) {
    db.prepare(`
      UPDATE leaderboard
      SET display_name = ?, branch = ?, avatar_icon = ?, avatar_color = ?, updated_at = datetime('now', 'localtime')
      WHERE user_id = ?
    `).run(next.displayName, next.branch, next.avatarIcon, next.avatarColor, userId);
  }

  return next;
}

export function getUserXpSummary(userId = 'default') {
  const row = db
    .prepare('SELECT total_xp, weekly_xp, arcade_xp, streak FROM leaderboard WHERE user_id = ?')
    .get(userId);

  if (!row) {
    return { totalXp: 0, weeklyXp: 0, arcadeXp: 0, streak: getStreak(userId).current };
  }
  return {
    totalXp: row.total_xp || 0,
    weeklyXp: row.weekly_xp || 0,
    arcadeXp: row.arcade_xp || 0,
    streak: Math.max(row.streak || 0, getStreak(userId).current)
  };
}

export function awardLeaderboardXp({
  userId = 'default',
  xpDelta = 0,
  source = 'quiz',
  displayName,
  branch,
  avatarIcon,
  avatarColor,
  streak
} = {}) {
  const delta = Math.max(0, Math.min(2000, Math.round(Number(xpDelta) || 0)));
  const settings = getUserSettings(userId);
  const currentStreak =
    streak !== undefined && Number.isFinite(Number(streak))
      ? Number(streak)
      : getStreak(userId).current;

  const name = (displayName ? String(displayName).trim().slice(0, 32) : '') || settings.displayName;
  const userBranch = branch || settings.branch;
  const icon = avatarIcon || settings.avatarIcon;
  const color = avatarColor || settings.avatarColor;
  const arcadeAdd = source === 'arcade' ? delta : 0;

  const existing = db
    .prepare('SELECT * FROM leaderboard WHERE user_id = ?')
    .get(userId);

  if (!existing) {
    db.prepare(`
      INSERT INTO leaderboard (
        user_id, display_name, branch, avatar_icon, avatar_color,
        streak, total_xp, weekly_xp, arcade_xp, is_seed, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now', 'localtime'))
    `).run(userId, name, userBranch, icon, color, currentStreak, delta, delta, arcadeAdd);
  } else {
    db.prepare(`
      UPDATE leaderboard
      SET display_name = ?,
          branch = ?,
          avatar_icon = ?,
          avatar_color = ?,
          streak = ?,
          total_xp = total_xp + ?,
          weekly_xp = weekly_xp + ?,
          arcade_xp = arcade_xp + ?,
          updated_at = datetime('now', 'localtime')
      WHERE user_id = ?
    `).run(name, userBranch, icon, color, Math.max(existing.streak || 0, currentStreak), delta, delta, arcadeAdd, userId);
  }

  return getUserXpSummary(userId);
}

export function getLeaderboard(filter = 'all', currentUserId = 'default') {
  // Ensure the current user appears on the board so their row is always visible
  const hasUser = db
    .prepare('SELECT user_id FROM leaderboard WHERE user_id = ?')
    .get(currentUserId);
  if (!hasUser && currentUserId === 'default') {
    const settings = getUserSettings(currentUserId);
    const streak = getStreak(currentUserId).current;
    db.prepare(`
      INSERT OR IGNORE INTO leaderboard (
        user_id, display_name, branch, avatar_icon, avatar_color,
        streak, total_xp, weekly_xp, arcade_xp, is_seed
      ) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, 0)
    `).run(currentUserId, settings.displayName, settings.branch, settings.avatarIcon, settings.avatarColor, streak);
  }

  const orderCol =
    filter === 'week' ? 'weekly_xp' : filter === 'arcade' ? 'arcade_xp' : 'total_xp';

  const rows = db
    .prepare(`SELECT * FROM leaderboard ORDER BY ${orderCol} DESC, streak DESC, total_xp DESC`)
    .all();

  return rows.map((r, idx) => ({
    rank: idx + 1,
    userId: r.user_id,
    displayName: r.display_name,
    branch: r.branch,
    avatarIcon: r.avatar_icon,
    avatarColor: r.avatar_color,
    streak: r.streak || 0,
    totalXp: r.total_xp || 0,
    weeklyXp: r.weekly_xp || 0,
    arcadeXp: r.arcade_xp || 0,
    score: r[orderCol] || 0,
    isCurrentUser: r.user_id === currentUserId
  }));
}

export function resetUserAllProgress(userId = 'default') {
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM user_progress WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_streaks WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM attempts').run();
    db.prepare(`
      UPDATE leaderboard
      SET total_xp = 0, weekly_xp = 0, arcade_xp = 0, streak = 0, updated_at = datetime('now', 'localtime')
      WHERE user_id = ? AND is_seed = 0
    `).run(userId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return {
    progress: getProgressSnapshot(userId),
    xp: getUserXpSummary(userId)
  };
}
