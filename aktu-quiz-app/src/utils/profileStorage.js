const SETTINGS_KEY = 'aktu_prephub_settings_v1';
const XP_KEY = 'aktu_prephub_xp_v1';
const BEST_COMBO_KEY = 'aktu_prephub_best_combo_v1';

export const DEFAULT_SETTINGS = {
  displayName: 'AKTU_Coder_101',
  avatarIcon: 'Code2',
  avatarColor: 'indigo',
  branch: 'CSE',
  darkMode: false,
  soundEnabled: true,
  defaultQuizMode: 'practice',
  defaultTimerSeconds: 60
};

export const EMPTY_XP = {
  totalXp: 0,
  weeklyXp: 0,
  arcadeXp: 0,
  streak: 0
};

export const AVATAR_COLORS = {
  indigo: { bg: 'bg-indigo-600', soft: 'bg-indigo-100 text-indigo-700', ring: 'ring-indigo-400', swatch: '#4f46e5' },
  violet: { bg: 'bg-violet-600', soft: 'bg-violet-100 text-violet-700', ring: 'ring-violet-400', swatch: '#7c3aed' },
  emerald: { bg: 'bg-emerald-600', soft: 'bg-emerald-100 text-emerald-700', ring: 'ring-emerald-400', swatch: '#059669' },
  cyan: { bg: 'bg-cyan-600', soft: 'bg-cyan-100 text-cyan-700', ring: 'ring-cyan-400', swatch: '#0891b2' },
  amber: { bg: 'bg-amber-500', soft: 'bg-amber-100 text-amber-800', ring: 'ring-amber-400', swatch: '#f59e0b' },
  rose: { bg: 'bg-rose-600', soft: 'bg-rose-100 text-rose-700', ring: 'ring-rose-400', swatch: '#e11d48' },
  teal: { bg: 'bg-teal-600', soft: 'bg-teal-100 text-teal-700', ring: 'ring-teal-400', swatch: '#0d9488' }
};

export const BRANCH_OPTIONS = ['CSE', 'CS-AI', 'IT', 'ECE'];

export const FALLBACK_LEADERBOARD = [
  { userId: 'seed_1', displayName: 'Ananya_Verma', branch: 'CSE', avatarIcon: 'Sparkles', avatarColor: 'violet', streak: 14, totalXp: 2840, weeklyXp: 680, arcadeXp: 1120 },
  { userId: 'seed_2', displayName: 'Rohan_Bitwise', branch: 'CS-AI', avatarIcon: 'Cpu', avatarColor: 'indigo', streak: 11, totalXp: 2490, weeklyXp: 720, arcadeXp: 980 },
  { userId: 'seed_3', displayName: 'Priya_Sharma', branch: 'IT', avatarIcon: 'Zap', avatarColor: 'emerald', streak: 9, totalXp: 2180, weeklyXp: 540, arcadeXp: 860 },
  { userId: 'seed_4', displayName: 'Karan_Stack', branch: 'CSE', avatarIcon: 'Terminal', avatarColor: 'cyan', streak: 7, totalXp: 1840, weeklyXp: 610, arcadeXp: 740 },
  { userId: 'seed_5', displayName: 'Sneha_OpAmp', branch: 'ECE', avatarIcon: 'Rocket', avatarColor: 'amber', streak: 6, totalXp: 1590, weeklyXp: 420, arcadeXp: 520 },
  { userId: 'seed_6', displayName: 'Dev_Euler', branch: 'CS-AI', avatarIcon: 'Code2', avatarColor: 'rose', streak: 5, totalXp: 1310, weeklyXp: 390, arcadeXp: 610 },
  { userId: 'seed_7', displayName: 'Ishaan_Py', branch: 'CSE', avatarIcon: 'Flame', avatarColor: 'indigo', streak: 4, totalXp: 1020, weeklyXp: 310, arcadeXp: 450 },
  { userId: 'seed_8', displayName: 'Meera_Logic', branch: 'IT', avatarIcon: 'Shield', avatarColor: 'teal', streak: 3, totalXp: 780, weeklyXp: 240, arcadeXp: 320 }
];

export function loadLocalSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLocalSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }));
  } catch {
    // ignore
  }
}

export function loadLocalXp() {
  try {
    const raw = localStorage.getItem(XP_KEY);
    if (!raw) return { ...EMPTY_XP };
    const parsed = JSON.parse(raw);
    return {
      totalXp: Number(parsed.totalXp || 0),
      weeklyXp: Number(parsed.weeklyXp || 0),
      arcadeXp: Number(parsed.arcadeXp || 0),
      streak: Number(parsed.streak || 0)
    };
  } catch {
    return { ...EMPTY_XP };
  }
}

export function saveLocalXp(xp) {
  try {
    localStorage.setItem(XP_KEY, JSON.stringify({ ...EMPTY_XP, ...xp }));
  } catch {
    // ignore
  }
}

export function loadBestCombo() {
  try {
    return Number(localStorage.getItem(BEST_COMBO_KEY) || 0);
  } catch {
    return 0;
  }
}

export function saveBestCombo(val) {
  try {
    const prev = loadBestCombo();
    if (val > prev) {
      localStorage.setItem(BEST_COMBO_KEY, String(val));
      return val;
    }
    return prev;
  } catch {
    return val;
  }
}

export function buildFallbackLeaderboard(filter, settings, xp, streak) {
  const key = filter === 'week' ? 'weeklyXp' : filter === 'arcade' ? 'arcadeXp' : 'totalXp';
  const combined = [
    ...FALLBACK_LEADERBOARD.map((e) => ({ ...e, isCurrentUser: false })),
    {
      userId: 'default',
      displayName: settings.displayName,
      branch: settings.branch,
      avatarIcon: settings.avatarIcon,
      avatarColor: settings.avatarColor,
      streak: streak || xp.streak || 0,
      totalXp: xp.totalXp || 0,
      weeklyXp: xp.weeklyXp || 0,
      arcadeXp: xp.arcadeXp || 0,
      isCurrentUser: true
    }
  ];
  return combined
    .sort((a, b) => (b[key] || 0) - (a[key] || 0) || b.streak - a.streak)
    .map((entry, idx) => ({ ...entry, rank: idx + 1, score: entry[key] || 0 }));
}
