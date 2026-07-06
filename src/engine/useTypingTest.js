import { useCallback, useEffect, useRef, useState } from "react";
import { generateWords } from "../data/words.js";

const SAMPLE_MS = 500; // wpm-series sampling resolution

/**
 * Core typing test engine.
 * mode: { type: "time", value: 30 } | { type: "words", value: 25 }
 *     | { type: "quote", text: "..." } | { type: "custom", text: "..." }
 */
export function useTypingTest(mode, opts = {}) {
  const [words, setWords] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | running | finished
  const [typed, setTyped] = useState(""); // current word buffer
  const [wordIndex, setWordIndex] = useState(0);
  const [completedWords, setCompletedWords] = useState([]); // [{ target, typed, correct }]
  const [timeLeft, setTimeLeft] = useState(mode.type === "time" ? mode.value : null);
  const [wpmSeries, setWpmSeries] = useState([]);

  const startTimeRef = useRef(null);
  const eventsRef = useRef([]); // flat keystroke events for mentor analysis
  const intervalRef = useRef(null);
  const wordsRef = useRef([]);

  // live-mirrors so intervals/callbacks never read stale state
  const completedWordsRef = useRef([]);
  const typedRef = useRef("");
  const wordIndexRef = useRef(0);
  const statusRef = useRef("idle");

  const isFixedText = mode.type === "quote" || mode.type === "custom";

  const buildWordSet = useCallback(() => {
    if (isFixedText) {
      return mode.text.trim().split(/\s+/);
    }
    const count = mode.type === "words" ? mode.value : 60; // time mode: buffer, extended dynamically
    return generateWords(count, opts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode.type, mode.value, mode.text, opts.punctuation, opts.numbers]);

  const reset = useCallback(() => {
    const initial = buildWordSet();
    setWords(initial);
    wordsRef.current = initial;
    setStatus("idle");
    statusRef.current = "idle";
    setTyped("");
    typedRef.current = "";
    setWordIndex(0);
    wordIndexRef.current = 0;
    setCompletedWords([]);
    completedWordsRef.current = [];
    setTimeLeft(mode.type === "time" ? mode.value : null);
    setWpmSeries([]);
    startTimeRef.current = null;
    eventsRef.current = [];
    clearInterval(intervalRef.current);
  }, [buildWordSet, mode.type, mode.value]);

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode.type, mode.value, mode.text]);

  const correctCharsCount = useCallback(() => {
    let correct = 0;
    let total = 0;
    for (const w of completedWordsRef.current) {
      total += w.target.length + 1;
      for (let i = 0; i < w.target.length; i++) {
        if (w.typed[i] === w.target[i]) correct += 1;
      }
    }
    return { correct, total };
  }, []);

  const computeLiveWpm = useCallback(() => {
    if (!startTimeRef.current) return 0;
    const elapsedMin = (Date.now() - startTimeRef.current) / 60000;
    if (elapsedMin <= 0) return 0;
    const { correct } = correctCharsCount();
    return Math.round(correct / 5 / elapsedMin);
  }, [correctCharsCount]);

  const finish = useCallback(() => {
    clearInterval(intervalRef.current);
    statusRef.current = "finished";
    setStatus("finished");
  }, []);

  // Single unified sampler: runs for BOTH time and word modes while the test
  // is active, using refs so it never reads stale closures. Also ticks the
  // countdown for time mode and extends the word buffer if a fast typist is
  // about to run out of generated words.
  useEffect(() => {
    if (status !== "running") return;

    intervalRef.current = setInterval(() => {
      if (mode.type === "time") {
        const elapsedSec = Math.round((Date.now() - startTimeRef.current) / 1000);
        const remaining = mode.value - elapsedSec;
        setTimeLeft(Math.max(remaining, 0));
        if (remaining <= 0) {
          finish();
          return;
        }
      }

      if (!isFixedText && wordIndexRef.current > wordsRef.current.length - 15) {
        const more = generateWords(40, opts);
        wordsRef.current = [...wordsRef.current, ...more];
        setWords(wordsRef.current);
      }

      const elapsedSec = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
      setWpmSeries((s) => [...s, { t: Math.round(elapsedSec), wpm: computeLiveWpm() }]);
    }, SAMPLE_MS);

    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, mode.type, mode.value]);

  const handleInput = useCallback(
    (value, isBackspace) => {
      if (statusRef.current === "finished") return;
      if (statusRef.current === "idle") {
        statusRef.current = "running";
        setStatus("running");
        startTimeRef.current = Date.now();
      }

      const now = Date.now();
      const currentTarget = wordsRef.current[wordIndexRef.current] || "";

      // Backspacing past the start of the current word steps back into the
      // previous word (only if it wasn't marked correct), MonkeyType-style.
      if (isBackspace && value === "" && typedRef.current === "" && wordIndexRef.current > 0) {
        const prevIndex = wordIndexRef.current - 1;
        const prevEntry = completedWordsRef.current[prevIndex];
        if (prevEntry && !prevEntry.correct) {
          const restored = completedWordsRef.current.slice(0, prevIndex);
          completedWordsRef.current = restored;
          setCompletedWords(restored);
          wordIndexRef.current = prevIndex;
          setWordIndex(prevIndex);
          typedRef.current = prevEntry.typed;
          setTyped(prevEntry.typed);
        }
        return;
      }

      if (value.endsWith(" ")) {
        const finalTyped = value.trim();
        const isCorrect = finalTyped === currentTarget;
        const nextCompleted = [...completedWordsRef.current, { target: currentTarget, typed: finalTyped, correct: isCorrect }];
        completedWordsRef.current = nextCompleted;
        setCompletedWords(nextCompleted);

        eventsRef.current.push({ expected: " ", correct: true, timestamp: now, backspace: false });

        const nextIndex = wordIndexRef.current + 1;
        wordIndexRef.current = nextIndex;
        setWordIndex(nextIndex);
        typedRef.current = "";
        setTyped("");

        if ((mode.type === "words" || isFixedText) && nextIndex >= wordsRef.current.length) {
          finish();
        }
        return;
      }

      const lastChar = value[value.length - 1];
      const expectedChar = currentTarget[value.length - 1];
      if (!isBackspace && value.length > typedRef.current.length) {
        eventsRef.current.push({
          expected: expectedChar,
          char: lastChar,
          correct: lastChar === expectedChar,
          timestamp: now,
          backspace: false,
        });
      } else if (isBackspace) {
        eventsRef.current.push({
          expected: currentTarget[value.length],
          char: null,
          correct: false,
          timestamp: now,
          backspace: true,
        });
      }
      typedRef.current = value;
      setTyped(value);

      // final word of a fixed-length test can be completed without a trailing space
      if (isFixedText && wordIndexRef.current === wordsRef.current.length - 1 && value === currentTarget) {
        const nextCompleted = [...completedWordsRef.current, { target: currentTarget, typed: value, correct: true }];
        completedWordsRef.current = nextCompleted;
        setCompletedWords(nextCompleted);
        finish();
      }
    },
    [mode.type, isFixedText, finish]
  );

  const results = useCallback(() => {
    const elapsedMin = startTimeRef.current ? (Date.now() - startTimeRef.current) / 60000 : 0;
    const { correct, total } = correctCharsCount();
    const wpm = elapsedMin > 0 ? Math.round(correct / 5 / elapsedMin) : 0;
    const rawWpm = elapsedMin > 0 ? Math.round(total / 5 / elapsedMin) : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;

    return {
      wpm,
      rawWpm,
      accuracy,
      completedWords: completedWordsRef.current,
      events: eventsRef.current,
      wpmSeries,
      durationSec: Math.round(elapsedMin * 60),
    };
  }, [correctCharsCount, wpmSeries]);

  return {
    words,
    status,
    typed,
    wordIndex,
    completedWords,
    timeLeft,
    handleInput,
    reset,
    results,
  };
}
