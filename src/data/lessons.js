import { COMMON_WORDS } from "./words.js";

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Generates pseudo-words from a restricted key set, mixing in real dictionary
// words when enough of them happen to fit that key set — keeps early lessons
// (which only unlock a handful of keys) from feeling totally artificial once
// enough letters are unlocked to spell real words.
function keysLesson(keys, count = 24) {
  const allowed = new Set(keys.map((k) => k.toLowerCase()));
  const realWordPool = COMMON_WORDS.filter((w) => [...w].every((ch) => allowed.has(ch)));
  const words = [];
  for (let i = 0; i < count; i++) {
    if (realWordPool.length >= 5 && Math.random() < 0.4) {
      words.push(pick(realWordPool));
    } else {
      const len = 2 + Math.floor(Math.random() * 3); // 2-4 chars
      let w = "";
      for (let j = 0; j < len; j++) w += pick(keys);
      words.push(w);
    }
  }
  return words;
}

function numbersLesson(count = 24) {
  const words = [];
  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.3) {
      words.push(pick(COMMON_WORDS));
    } else {
      const len = 1 + Math.floor(Math.random() * 3);
      let n = "";
      for (let j = 0; j < len; j++) n += Math.floor(Math.random() * 10);
      words.push(n);
    }
  }
  return words;
}

function punctuationLesson(marks, count = 24) {
  const words = [];
  for (let i = 0; i < count; i++) {
    const w = pick(COMMON_WORDS);
    words.push(Math.random() < 0.6 ? w + pick(marks) : w);
  }
  return words;
}

function symbolsLesson(count = 24) {
  const symbols = ["@", "#", "$", "%", "&", "*", "-", "_", "+", "="];
  const words = [];
  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.5) {
      words.push(pick(symbols) + pick(COMMON_WORDS));
    } else {
      words.push(pick(COMMON_WORDS) + pick(symbols));
    }
  }
  return words;
}

function commonWordsLesson(minLen, maxLen, count = 30) {
  const pool = COMMON_WORDS.filter((w) => w.length >= minLen && w.length <= maxLen);
  const source = pool.length >= 8 ? pool : COMMON_WORDS;
  return shuffle(source).slice(0, count).concat(shuffle(source).slice(0, Math.max(0, count - source.length)));
}

function capitalizationLesson(count = 24) {
  return Array.from({ length: count }, () => {
    const w = pick(COMMON_WORDS);
    return w.charAt(0).toUpperCase() + w.slice(1);
  });
}

function sentenceLesson(count = 26) {
  const words = [];
  for (let i = 0; i < count; i++) {
    let w = pick(COMMON_WORDS);
    if (i === 0) w = w.charAt(0).toUpperCase() + w.slice(1);
    if (Math.random() < 0.15) w += pick([",", "."]);
    words.push(w);
  }
  return words;
}

export const LESSONS = [
  // --- Foundations: home row ---
  { id: "home-left", group: "Foundations", title: "Home Row · Left Hand", desc: "a s d f — rest your left fingers here and don't look down.",
    generate: () => keysLesson(["a", "s", "d", "f"]), minAccuracy: 88 },
  { id: "home-right", group: "Foundations", title: "Home Row · Right Hand", desc: "j k l ; — your right hand's resting position.",
    generate: () => keysLesson(["j", "k", "l", ";"]), minAccuracy: 88 },
  { id: "home-combined", group: "Foundations", title: "Home Row · Combined", desc: "All eight home-row keys together.",
    generate: () => keysLesson(["a", "s", "d", "f", "j", "k", "l", ";"]), minAccuracy: 88 },

  // --- Reaching up: top row ---
  { id: "top-left", group: "Reaching Up", title: "Top Row · Left Hand", desc: "q w e r — stretch up from home row.",
    generate: () => keysLesson(["q", "w", "e", "r", "a", "s", "d", "f"]), minAccuracy: 86 },
  { id: "top-right", group: "Reaching Up", title: "Top Row · Right Hand", desc: "u i o p — the right hand's turn to stretch.",
    generate: () => keysLesson(["u", "i", "o", "p", "j", "k", "l", ";"]), minAccuracy: 86 },
  { id: "top-combined", group: "Reaching Up", title: "Top Row · Combined", desc: "Every letter from home row and top row.",
    generate: () => keysLesson(["q", "w", "e", "r", "u", "i", "o", "p", "a", "s", "d", "f", "j", "k", "l", ";"]), minAccuracy: 85 },

  // --- Reaching down: bottom row ---
  { id: "bottom-left", group: "Reaching Down", title: "Bottom Row · Left Hand", desc: "z x c v — reaching below home row.",
    generate: () => keysLesson(["z", "x", "c", "v", "a", "s", "d", "f"]), minAccuracy: 85 },
  { id: "bottom-right", group: "Reaching Down", title: "Bottom Row · Right Hand", desc: "n m , . — finishing the bottom row.",
    generate: () => keysLesson(["n", "m", ",", ".", "j", "k", "l"]), minAccuracy: 85 },
  { id: "all-letters", group: "Reaching Down", title: "All Letters Combined", desc: "Every letter on the keyboard, mixed freely.",
    generate: () => keysLesson(["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "a", "s", "d", "f", "g", "h", "j", "k", "l", "z", "x", "c", "v", "b", "n", "m"]), minAccuracy: 84 },

  // --- Numbers & symbols ---
  { id: "numbers", group: "Numbers & Symbols", title: "Number Row", desc: "Digits mixed with familiar words.",
    generate: () => numbersLesson(), minAccuracy: 85 },
  { id: "punctuation", group: "Numbers & Symbols", title: "Punctuation", desc: "Commas, periods, and the rhythm they add.",
    generate: () => punctuationLesson([",", ".", "!", "?"]), minAccuracy: 85 },
  { id: "symbols", group: "Numbers & Symbols", title: "Symbols", desc: "@ # $ % & — the keys that need a shift.",
    generate: () => symbolsLesson(), minAccuracy: 82 },

  // --- Real words ---
  { id: "short-words", group: "Real Words", title: "Common Short Words", desc: "The words that make up most of everyday typing.",
    generate: () => commonWordsLesson(2, 4), minAccuracy: 90 },
  { id: "long-words", group: "Real Words", title: "Longer Words", desc: "Multi-syllable words that test rhythm.",
    generate: () => commonWordsLesson(6, 12), minAccuracy: 88 },
  { id: "capitalization", group: "Real Words", title: "Capitalization", desc: "Working the Shift key into your rhythm.",
    generate: () => capitalizationLesson(), minAccuracy: 88 },
  { id: "sentences", group: "Real Words", title: "Sentences", desc: "Words, punctuation, and capitals — all together.",
    generate: () => sentenceLesson(), minAccuracy: 87 },

  // --- Speed & endurance ---
  { id: "speed-burst", group: "Speed & Endurance", title: "Speed Burst", desc: "A short, fast test — chase your WPM, not perfection.",
    generate: () => commonWordsLesson(2, 8, 40), minAccuracy: 80 },
  { id: "endurance", group: "Speed & Endurance", title: "Endurance Run", desc: "A longer passage to build stamina and consistency.",
    generate: () => commonWordsLesson(2, 10, 90), minAccuracy: 85 },
];

export function getLessonById(id) {
  return LESSONS.find((l) => l.id === id) || null;
}

export function getLessonGroups() {
  const groups = [];
  for (const lesson of LESSONS) {
    let g = groups.find((x) => x.name === lesson.group);
    if (!g) {
      g = { name: lesson.group, lessons: [] };
      groups.push(g);
    }
    g.lessons.push(lesson);
  }
  return groups;
}

/** A lesson is unlocked if it's the first lesson overall, or the previous lesson in the curriculum has been completed. */
export function isLessonUnlocked(lessonId, progress) {
  const idx = LESSONS.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return true;
  const prev = LESSONS[idx - 1];
  return Boolean(progress[prev.id]?.completed);
}

export function getNextLesson(id) {
  const idx = LESSONS.findIndex((l) => l.id === id);
  return idx >= 0 ? LESSONS[idx + 1] || null : null;
}

export function computeStars(accuracy, minAccuracy) {
  if (accuracy < minAccuracy) return 0;
  if (accuracy >= 98) return 3;
  if (accuracy >= 93) return 2;
  return 1;
}
