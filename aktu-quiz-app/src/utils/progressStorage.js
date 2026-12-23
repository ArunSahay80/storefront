const STORAGE_KEY = 'aktu_prephub_progress_v1';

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

export const EMPTY_PROGRESS = {
  mistakeBankIds: [],
  masteredIds: [],
  bookmarkedIds: [],
  masteredBySubject: {},
  mistakesBySubject: {},
  streak: {
    current: 0,
    longest: 0,
    lastActiveDate: null,
    activeToday: false,
    activeDates: []
  }
};

export function loadLocalProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed = JSON.parse(raw);
    const today = getLocalDateString();
    const yesterday = getPreviousDateString(today);
    const streak = parsed.streak || EMPTY_PROGRESS.streak;
    const isAlive = streak.lastActiveDate === today || streak.lastActiveDate === yesterday;

    return {
      mistakeBankIds: Array.isArray(parsed.mistakeBankIds) ? parsed.mistakeBankIds : [],
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      masteredBySubject: parsed.masteredBySubject || {},
      mistakesBySubject: parsed.mistakesBySubject || {},
      streak: {
        current: isAlive ? Number(streak.current || 0) : 0,
        longest: Number(streak.longest || 0),
        lastActiveDate: streak.lastActiveDate || null,
        activeToday: streak.lastActiveDate === today,
        activeDates: Array.isArray(streak.activeDates) ? streak.activeDates : []
      }
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveLocalProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyOutcomeLocally(progress, questionId, subjectId, isCorrect) {
  const qId = Number(questionId);
  const mistakes = new Set(progress.mistakeBankIds || []);
  const mastered = new Set(progress.masteredIds || []);
  const masteredBySubject = { ...(progress.masteredBySubject || {}) };
  const mistakesBySubject = { ...(progress.mistakesBySubject || {}) };

  const wasMastered = mastered.has(qId);
  const wasMistake = mistakes.has(qId);

  if (isCorrect) {
    if (wasMistake) {
      mistakes.delete(qId);
      if (subjectId) mistakesBySubject[subjectId] = Math.max(0, (mistakesBySubject[subjectId] || 0) - 1);
    }
    if (!wasMastered) {
      mastered.add(qId);
      if (subjectId) masteredBySubject[subjectId] = (masteredBySubject[subjectId] || 0) + 1;
    }
  } else if (!wasMistake) {
    mistakes.add(qId);
    if (subjectId) mistakesBySubject[subjectId] = (mistakesBySubject[subjectId] || 0) + 1;
  }

  const next = {
    ...progress,
    mistakeBankIds: [...mistakes],
    masteredIds: [...mastered],
    masteredBySubject,
    mistakesBySubject
  };
  saveLocalProgress(next);
  return next;
}

export function toggleBookmarkLocally(progress, questionId) {
  const qId = Number(questionId);
  const set = new Set(progress.bookmarkedIds || []);
  const isAdding = !set.has(qId);
  if (isAdding) set.add(qId);
  else set.delete(qId);
  const next = { ...progress, bookmarkedIds: [...set] };
  saveLocalProgress(next);
  return next;
}

export function bumpStreakLocally(progress) {
  const today = getLocalDateString();
  const yesterday = getPreviousDateString(today);
  const prev = progress.streak || EMPTY_PROGRESS.streak;

  let current = prev.current || 0;
  if (prev.lastActiveDate === today) {
    current = Math.max(1, current);
  } else if (prev.lastActiveDate === yesterday) {
    current += 1;
  } else {
    current = 1;
  }

  const longest = Math.max(prev.longest || 0, current);
  const activeDates = Array.isArray(prev.activeDates) ? [...prev.activeDates] : [];
  if (!activeDates.includes(today)) activeDates.push(today);

  const next = {
    ...progress,
    streak: {
      current,
      longest,
      lastActiveDate: today,
      activeToday: true,
      activeDates: activeDates.slice(-90)
    }
  };
  saveLocalProgress(next);
  return next;
}
