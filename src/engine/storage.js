// All persisted data is namespaced by a "namespace" string — "guest" for
// anonymous use, or the logged-in user's id once auth is wired up (see
// src/lib/authClient.js). This is what makes per-user progress tracking work
// entirely client-side today, and is a straightforward mapping onto real
// per-user rows in a backend later (see README "Backend integration").

const BASE_KEYS = {
  HISTORY: "typoholic_history",
  STREAK: "typoholic_streak",
  BESTS: "typoholic_bests",
  PREFS: "typoholic_prefs",
  WEAKSPOTS: "typoholic_weakspots",
  DAILY: "typoholic_daily_completed",
  LESSONS: "typoholic_lesson_progress",
};

function nsKey(base, ns) {
  return `${base}:${ns || "guest"}`;
}

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode, quota) - fail silently
  }
}

export function getHistory(ns) {
  return safeGet(nsKey(BASE_KEYS.HISTORY, ns), []);
}

export function addHistoryEntry(entry, ns) {
  const history = getHistory(ns);
  history.push(entry);
  const trimmed = history.slice(-300); // keep last 300 tests to avoid unbounded growth
  safeSet(nsKey(BASE_KEYS.HISTORY, ns), trimmed);
  return trimmed;
}

export function getBests(ns) {
  return safeGet(nsKey(BASE_KEYS.BESTS, ns), {});
}

export function updateBests(modeKey, wpm, ns) {
  const bests = getBests(ns);
  const prev = bests[modeKey] || 0;
  const isNewBest = wpm > prev;
  if (isNewBest) {
    bests[modeKey] = wpm;
    safeSet(nsKey(BASE_KEYS.BESTS, ns), bests);
  }
  return { bests, isNewBest };
}

const DEFAULT_PREFS = {
  theme: "ink",
  soundPack: "off",
  mentorTone: "encouraging",
  punctuation: false,
  numbers: false,
};

export function getPrefs(ns) {
  return { ...DEFAULT_PREFS, ...safeGet(nsKey(BASE_KEYS.PREFS, ns), {}) };
}

export function setPrefs(prefs, ns) {
  safeSet(nsKey(BASE_KEYS.PREFS, ns), prefs);
}

export function getWeakspots(ns) {
  return safeGet(nsKey(BASE_KEYS.WEAKSPOTS, ns), { keys: {}, words: {}, bigrams: {} });
}

export function updateWeakspots(next, ns) {
  safeSet(nsKey(BASE_KEYS.WEAKSPOTS, ns), next);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a, b) {
  const d1 = new Date(a);
  const d2 = new Date(b);
  return Math.round((d2 - d1) / 86400000);
}

export function touchStreak(ns) {
  const key = nsKey(BASE_KEYS.STREAK, ns);
  const streak = safeGet(key, { current: 0, longest: 0, lastActive: null });
  const today = todayStr();
  if (streak.lastActive === today) return streak;
  if (streak.lastActive) {
    const gap = daysBetween(streak.lastActive, today);
    if (gap === 1) streak.current += 1;
    else if (gap > 1) streak.current = 1;
  } else {
    streak.current = 1;
  }
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastActive = today;
  safeSet(key, streak);
  return streak;
}

export function getStreak(ns) {
  return safeGet(nsKey(BASE_KEYS.STREAK, ns), { current: 0, longest: 0, lastActive: null });
}

export function getDailyCompletion(ns) {
  return safeGet(nsKey(BASE_KEYS.DAILY, ns), null);
}

export function setDailyCompletion(dayId, ns) {
  safeSet(nsKey(BASE_KEYS.DAILY, ns), dayId);
}

// Lesson progress: { [lessonId]: { completed: bool, bestAccuracy: number, stars: 0-3, attempts: number } }
export function getLessonProgress(ns) {
  return safeGet(nsKey(BASE_KEYS.LESSONS, ns), {});
}

export function updateLessonProgress(lessonId, result, ns) {
  const progress = getLessonProgress(ns);
  const prev = progress[lessonId] || { completed: false, bestAccuracy: 0, stars: 0, attempts: 0 };
  progress[lessonId] = {
    completed: prev.completed || result.passed,
    bestAccuracy: Math.max(prev.bestAccuracy, result.accuracy),
    stars: Math.max(prev.stars, result.stars),
    attempts: prev.attempts + 1,
  };
  safeSet(nsKey(BASE_KEYS.LESSONS, ns), progress);
  return progress;
}

// One-time copy of guest progress into a freshly created account, so signing
// up doesn't throw away everything a visitor already did as a guest. Only
// runs if the target namespace has no history yet (won't clobber an existing
// account's data).
export function migrateGuestDataTo(newNs) {
  if (newNs === "guest") return;
  const existing = getHistory(newNs);
  if (existing.length > 0) return; // account already has its own data

  for (const base of Object.values(BASE_KEYS)) {
    const guestVal = safeGet(nsKey(base, "guest"), null);
    if (guestVal !== null) safeSet(nsKey(base, newNs), guestVal);
  }
}
