// Top common English words, used to generate randomized test content.
export const COMMON_WORDS = [
  "the","of","and","a","to","in","is","you","that","it","he","was","for","on","are","as","with","his","they","i",
  "at","be","this","have","from","or","one","had","by","word","but","not","what","all","were","we","when","your","can","said",
  "there","use","an","each","which","she","do","how","their","if","will","up","other","about","out","many","then","them","these","so",
  "some","her","would","make","like","him","into","time","has","look","two","more","write","go","see","number","no","way","could","people",
  "my","than","first","water","been","call","who","oil","its","now","find","long","down","day","did","get","come","made","may","part",
  "over","new","sound","take","only","little","work","know","place","year","live","me","back","give","most","very","after","thing","our","just",
  "name","good","sentence","man","think","say","great","where","help","through","much","before","line","right","too","mean","old","any","same","tell",
  "boy","follow","came","want","show","also","around","form","three","small","set","put","end","does","another","well","large","must","big","even",
  "such","because","turn","here","why","ask","went","men","read","need","land","different","home","us","move","try","kind","hand","picture","again",
  "change","off","play","spell","air","away","animal","house","point","page","letter","mother","answer","found","study","still","learn","should","america","world"
];

export const PUNCTUATION_MARKS = [",", ".", "!", "?", ";", ":"];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generates a stream of words for a test.
 * @param {number} count - number of words to generate
 * @param {object} opts - { punctuation: bool, numbers: bool }
 */
export function generateWords(count, opts = {}) {
  const { punctuation = false, numbers = false } = opts;
  const words = [];
  for (let i = 0; i < count; i++) {
    let w = pick(COMMON_WORDS);
    if (numbers && Math.random() < 0.08) {
      w = String(Math.floor(Math.random() * 999) + 1);
    }
    if (punctuation && Math.random() < 0.12) {
      w = w + pick(PUNCTUATION_MARKS);
    }
    words.push(w);
  }
  return words;
}

// Deterministic PRNG (mulberry32) so everyone gets the same daily challenge on a given date.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromDate(dateStr) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function getDailyChallengeId() {
  return new Date().toISOString().slice(0, 10);
}

/** Same word list for every visitor on a given calendar day. */
export function getDailyChallengeWords(count = 30) {
  const dayId = getDailyChallengeId();
  const rand = mulberry32(seedFromDate(dayId));
  const words = [];
  for (let i = 0; i < count; i++) {
    words.push(COMMON_WORDS[Math.floor(rand() * COMMON_WORDS.length)]);
  }
  return { dayId, words };
}

export const QUOTES = [
  "The only way to do great work is to love what you do and never stop being curious about it.",
  "Simplicity is the ultimate sophistication, achieved not by addition but by the careful removal of everything unnecessary.",
  "Practice does not make perfect, only perfect practice makes perfect, and perfect practice takes patience.",
  "Typing well is not about speed alone, it is about rhythm, accuracy, and the quiet confidence that follows repetition.",
  "Every expert was once a beginner who refused to give up even when their fingers stumbled over the keys."
];

export function getRandomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}
