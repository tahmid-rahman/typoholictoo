// Mentor Engine v1 — rule-based analysis of a completed typing test.
// Input: a "session" object built during the test (see typingEngine.js), plus
// running weak-spot history from storage. Output: an insight + suggested drill.

/**
 * @param {object} session
 *   session.events: [{ char, expected, correct, timestamp }]
 *   session.wpm, session.rawWpm, session.accuracy
 *   session.wpmSeries: [{ t, wpm }] sampled during the test (for consistency)
 * @param {object} weakspots - running history from storage.getWeakspots()
 */
const TONE = {
  encouraging: {
    key: (k, pct) => `The letter "${k}" is tripping you up — you're mistyping it about ${pct}% of the time it appears. Totally fixable with a little focused practice.`,
    bigram: (bg, pct) => `Your speed drops noticeably on the letter pair "${bg}" — about ${pct}% slower than your average. A short drill on this pair should smooth it right out.`,
    consistency: () => `Your pace is bursty — fast bursts followed by stalls, rather than a steady rhythm. Smoothing this out usually raises your average more than typing faster ever does.`,
    focus: (pct) => `Your accuracy dropped ${pct}% in the second half of the test — you may be losing focus rather than losing skill. A shorter test might suit you better right now.`,
    correction: () => `You're correcting a lot mid-word. Try typing a little slower and more deliberately for a few tests — accuracy compounds into speed.`,
    praise: () => `Solid, clean test — no clear weak spot this time. Keep stacking sessions like this.`,
  },
  neutral: {
    key: (k, pct) => `Error rate for "${k}": ${pct}%, above your average.`,
    bigram: (bg, pct) => `Transition "${bg}" is ${pct}% slower than your average pace.`,
    consistency: () => `Typing rhythm is inconsistent across this test — noticeable speed variance detected.`,
    focus: (pct) => `Accuracy decreased by ${pct}% between the first and second half of the test.`,
    correction: () => `Correction rate is high relative to total keystrokes.`,
    praise: () => `No significant weak spot detected in this test.`,
  },
  "drill-sergeant": {
    key: (k, pct) => `"${k}" again? That's ${pct}% wrong on that key. Unacceptable — drill it until it's automatic.`,
    bigram: (bg, pct) => `You choke on "${bg}" every time — ${pct}% slower than it should be. No excuses, drill it.`,
    consistency: () => `Your rhythm is a mess — sprinting then stalling. Steady pace, now. Consistency wins tests, not bursts.`,
    focus: (pct) => `You checked out halfway through — accuracy fell ${pct}%. Focus doesn't get to take a break. Shorter reps until it does.`,
    correction: () => `Too many corrections. Slow down and get it right the first time — sloppy fast is still sloppy.`,
    praise: () => `Clean test. No complaints this time. Don't get comfortable.`,
  },
};

export function analyzeSession(session, weakspots, tone = "encouraging") {
  const phrase = TONE[tone] || TONE.encouraging;
  const { events, wpmSeries = [] } = session;

  // 1. Per-key error rate for this session
  const keyStats = {}; // char -> { total, errors }
  const bigramTimes = {}; // "th" -> [gap, gap, ...]
  let backspaces = 0;

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const key = e.expected?.toLowerCase();
    if (!key || key === " ") continue;
    if (!keyStats[key]) keyStats[key] = { total: 0, errors: 0 };
    keyStats[key].total += 1;
    if (!e.correct) keyStats[key].errors += 1;
    if (e.backspace) backspaces += 1;

    if (i > 0) {
      const prev = events[i - 1];
      if (prev.expected && prev.expected !== " " && key !== " ") {
        const bigram = (prev.expected + key).toLowerCase();
        const gap = e.timestamp - prev.timestamp;
        if (gap > 0 && gap < 2000) {
          if (!bigramTimes[bigram]) bigramTimes[bigram] = [];
          bigramTimes[bigram].push(gap);
        }
      }
    }
  }

  // 2. Merge into running weak-spot history (decayed average)
  const updatedKeys = { ...weakspots.keys };
  for (const [k, stat] of Object.entries(keyStats)) {
    const rate = stat.total ? stat.errors / stat.total : 0;
    const prevRate = updatedKeys[k]?.rate ?? rate;
    updatedKeys[k] = {
      rate: prevRate * 0.6 + rate * 0.4, // exponential smoothing across sessions
      samples: (updatedKeys[k]?.samples || 0) + stat.total,
    };
  }

  const updatedBigrams = { ...weakspots.bigrams };
  const avgGapOverall = averageAllGaps(bigramTimes);
  for (const [bg, gaps] of Object.entries(bigramTimes)) {
    const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const prevAvg = updatedBigrams[bg]?.avg ?? avg;
    updatedBigrams[bg] = {
      avg: prevAvg * 0.6 + avg * 0.4,
      samples: (updatedBigrams[bg]?.samples || 0) + gaps.length,
    };
  }

  // 3. Consistency: variance of the WPM series during the test
  const consistency = computeConsistency(wpmSeries);

  // 4. Focus fade: compare first-third accuracy vs last-third accuracy
  const focusFade = computeFocusFade(events);

  // 5. Rank problems and produce ONE headline insight + drill
  const candidates = [];

  const worstKey = topByRate(updatedKeys, 3);
  if (worstKey && worstKey.rate > 0.12 && worstKey.samples >= 5) {
    candidates.push({
      priority: worstKey.rate * 100,
      type: "key",
      target: worstKey.key,
      text: phrase.key(worstKey.key, Math.round(worstKey.rate * 100)),
      drill: { kind: "key-focus", key: worstKey.key },
      drillLabel: `Drill: words with "${worstKey.key}"`,
    });
  }

  const worstBigram = slowestBigram(updatedBigrams, avgGapOverall);
  if (worstBigram && worstBigram.ratio > 1.4 && worstBigram.samples >= 4) {
    candidates.push({
      priority: worstBigram.ratio * 20,
      type: "bigram",
      target: worstBigram.bigram,
      text: phrase.bigram(worstBigram.bigram, Math.round((worstBigram.ratio - 1) * 100)),
      drill: { kind: "bigram-focus", bigram: worstBigram.bigram },
      drillLabel: `Drill: "${worstBigram.bigram}" transitions`,
    });
  }

  if (consistency.variance > 0.28) {
    candidates.push({
      priority: consistency.variance * 60,
      type: "consistency",
      text: phrase.consistency(),
      drill: { kind: "steady-pace" },
      drillLabel: `Drill: steady-pace practice`,
    });
  }

  if (focusFade > 0.08) {
    candidates.push({
      priority: focusFade * 80,
      type: "focus",
      text: phrase.focus(Math.round(focusFade * 100)),
      drill: { kind: "short-burst" },
      drillLabel: `Drill: short focused sets`,
    });
  }

  if (backspaces > events.length * 0.15) {
    candidates.push({
      priority: 40,
      type: "correction",
      text: phrase.correction(),
      drill: { kind: "slow-deliberate" },
      drillLabel: `Drill: slow & deliberate`,
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  const top = candidates[0] || {
    type: "praise",
    text: phrase.praise(),
    drill: null,
    drillLabel: null,
  };

  return {
    insight: top,
    updatedWeakspots: {
      keys: updatedKeys,
      bigrams: updatedBigrams,
      words: weakspots.words || {},
    },
  };
}

function averageAllGaps(bigramTimes) {
  const all = Object.values(bigramTimes).flat();
  if (!all.length) return 0;
  return all.reduce((a, b) => a + b, 0) / all.length;
}

function topByRate(keys, minSamples) {
  let best = null;
  for (const [key, stat] of Object.entries(keys)) {
    if (stat.samples < minSamples) continue;
    if (!best || stat.rate > best.rate) {
      best = { key, rate: stat.rate, samples: stat.samples };
    }
  }
  return best;
}

function slowestBigram(bigrams, avgOverall) {
  if (!avgOverall) return null;
  let best = null;
  for (const [bigram, stat] of Object.entries(bigrams)) {
    const ratio = stat.avg / avgOverall;
    if (!best || ratio > best.ratio) {
      best = { bigram, ratio, samples: stat.samples };
    }
  }
  return best;
}

function computeConsistency(wpmSeries) {
  if (wpmSeries.length < 4) return { variance: 0 };
  const vals = wpmSeries.map((p) => p.wpm);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  if (mean === 0) return { variance: 0 };
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
  const cv = Math.sqrt(variance) / mean; // coefficient of variation
  return { variance: cv };
}

function computeFocusFade(events) {
  const valid = events.filter((e) => e.expected && e.expected !== " ");
  if (valid.length < 10) return 0;
  const mid = Math.floor(valid.length / 2);
  const first = valid.slice(0, mid);
  const second = valid.slice(mid);
  const acc = (arr) => arr.filter((e) => e.correct).length / arr.length;
  const firstAcc = acc(first);
  const secondAcc = acc(second);
  return Math.max(0, firstAcc - secondAcc);
}

// Generates a follow-up drill word list based on the mentor's suggested drill.
export function buildDrillWords(drill, commonWords) {
  if (!drill) return [];
  if (drill.kind === "key-focus") {
    const words = commonWords.filter((w) => w.includes(drill.key));
    return shuffle(words).slice(0, 25);
  }
  if (drill.kind === "bigram-focus") {
    const words = commonWords.filter((w) => w.includes(drill.bigram));
    if (words.length >= 8) return shuffle(words).slice(0, 25);
    // fallback: repeat the bigram inside filler words
    return Array.from({ length: 20 }, () => drill.bigram + pickRandom(commonWords));
  }
  if (drill.kind === "steady-pace" || drill.kind === "short-burst" || drill.kind === "slow-deliberate") {
    return shuffle(commonWords).slice(0, 20);
  }
  return [];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const LESSON_TONE = {
  encouraging: {
    pass: (title, acc) => `Nice work — you passed "${title}" with ${acc}% accuracy. That's a real step forward.`,
    fail: (title, acc, need) => `Not quite there yet on "${title}" (${acc}% — you need ${need}%). That's completely normal on a new set of keys. Give it another go.`,
  },
  neutral: {
    pass: (title, acc) => `"${title}" passed at ${acc}% accuracy.`,
    fail: (title, acc, need) => `"${title}" not passed: ${acc}% accuracy, ${need}% required.`,
  },
  "drill-sergeant": {
    pass: (title, acc) => `"${title}" cleared at ${acc}%. Good. Next.`,
    fail: (title, acc, need) => `${acc}% isn't good enough for "${title}" — ${need}% is the bar. Run it again.`,
  },
};

/** Generates teacher-voice feedback for a completed lesson attempt. */
export function buildLessonFeedback(lesson, accuracy, stars, tone = "encouraging") {
  const phrasing = LESSON_TONE[tone] || LESSON_TONE.encouraging;
  const passed = accuracy >= lesson.minAccuracy;
  const text = passed
    ? phrasing.pass(lesson.title, Math.round(accuracy))
    : phrasing.fail(lesson.title, Math.round(accuracy), lesson.minAccuracy);
  return { passed, stars, text };
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Builds a weekly mentor summary from test history + the running weak-spot profile.
export function buildWeeklySummary(history, weakspots, tone = "encouraging") {
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const thisWeek = history.filter((h) => now - new Date(h.date).getTime() < weekMs);
  const lastWeek = history.filter((h) => {
    const age = now - new Date(h.date).getTime();
    return age >= weekMs && age < weekMs * 2;
  });

  if (thisWeek.length === 0) return null;

  const avg = (arr, key) => (arr.length ? arr.reduce((a, b) => a + b[key], 0) / arr.length : 0);

  const thisWpm = avg(thisWeek, "wpm");
  const lastWpm = avg(lastWeek, "wpm");
  const thisAcc = avg(thisWeek, "accuracy");
  const lastAcc = avg(lastWeek, "accuracy");

  const wpmDelta = lastWeek.length ? Math.round(thisWpm - lastWpm) : null;
  const accDelta = lastWeek.length ? Math.round(thisAcc - lastAcc) : null;

  const topKey = Object.entries(weakspots.keys || {})
    .filter(([, v]) => v.samples >= 8)
    .sort((a, b) => b[1].rate - a[1].rate)[0];

  const lines = [];
  const openers = {
    encouraging: `You typed ${thisWeek.length} test${thisWeek.length === 1 ? "" : "s"} this week — nice consistency.`,
    neutral: `${thisWeek.length} test${thisWeek.length === 1 ? "" : "s"} logged this week.`,
    "drill-sergeant": `${thisWeek.length} test${thisWeek.length === 1 ? "" : "s"} this week. Keep the volume up.`,
  };
  lines.push(openers[tone] || openers.encouraging);

  if (wpmDelta !== null) {
    if (wpmDelta > 0) lines.push(`Your average WPM is up ${wpmDelta} from last week.`);
    else if (wpmDelta < 0) lines.push(`Your average WPM dipped ${Math.abs(wpmDelta)} from last week — normal fluctuation, not a trend yet.`);
    else lines.push(`Your average WPM held steady from last week.`);
  }

  if (accDelta !== null && Math.abs(accDelta) >= 1) {
    lines.push(accDelta > 0 ? `Accuracy improved ${accDelta}%.` : `Accuracy dropped ${Math.abs(accDelta)}% — might be worth slowing down slightly.`);
  }

  if (topKey) {
    lines.push(`Your most persistent weak spot is still the letter "${topKey[0]}" — a focused drill there would help more than general practice right now.`);
  }

  return {
    testsThisWeek: thisWeek.length,
    avgWpm: Math.round(thisWpm),
    avgAccuracy: Math.round(thisAcc),
    wpmDelta,
    accDelta,
    text: lines.join(" "),
  };
}
