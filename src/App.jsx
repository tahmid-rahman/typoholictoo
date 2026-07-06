import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import TestScreen from "./components/TestScreen.jsx";
import ResultsScreen from "./components/ResultsScreen.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Learn from "./components/Learn.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import ShortcutsModal from "./components/ShortcutsModal.jsx";
import CustomTextModal from "./components/CustomTextModal.jsx";
import DailyChallengeBanner from "./components/DailyChallengeBanner.jsx";
import AuthModal from "./components/AuthModal.jsx";
import { useTypingTest } from "./engine/useTypingTest.js";
import { analyzeSession, buildDrillWords, buildLessonFeedback } from "./engine/mentor.js";
import { COMMON_WORDS, getRandomQuote, getDailyChallengeWords, getDailyChallengeId } from "./data/words.js";
import { applyTheme } from "./data/themes.js";
import { getNextLesson, computeStars } from "./data/lessons.js";
import { getCurrentUser, signOut as authSignOut } from "./lib/authClient.js";
import {
  addHistoryEntry, getHistory, getBests, updateBests, getWeakspots, updateWeakspots,
  touchStreak, getStreak, getPrefs, setPrefs as persistPrefs,
  getDailyCompletion, setDailyCompletion, getLessonProgress, updateLessonProgress,
  migrateGuestDataTo,
} from "./engine/storage.js";

const MODE_KEYS = ["time", "words", "quote", "custom"];

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const ns = user?.userId || "guest";

  const [prefs, setPrefsState] = useState(() => getPrefs(ns));
  const [mode, setMode] = useState({ type: "time", value: 30 });
  const [view, setView] = useState("test");
  const [result, setResult] = useState(null);
  const [insight, setInsight] = useState(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [isDrill, setIsDrill] = useState(false);
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [lessonResult, setLessonResult] = useState(null);
  const [testKey, setTestKey] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const [history, setHistory] = useState(() => getHistory(ns));
  const [bests, setBests] = useState(() => getBests(ns));
  const [streak, setStreak] = useState(() => getStreak(ns));
  const [weakspots, setWeakspots] = useState(() => getWeakspots(ns));
  const [lessonProgress, setLessonProgress] = useState(() => getLessonProgress(ns));
  const [dailyCompleted, setDailyCompletedState] = useState(() => getDailyCompletion(ns) === getDailyChallengeId());

  const baseModeRef = useRef(mode);
  const handledFinishRef = useRef(false);

  const engine = useTypingTest(mode, { punctuation: prefs.punctuation, numbers: prefs.numbers });
  const modeKey = mode.type === "time" ? `time-${mode.value}` : mode.type === "words" ? `words-${mode.value}` : mode.type;

  useEffect(() => {
    applyTheme(prefs.theme);
  }, [prefs.theme]);

  // Reload every namespaced slice of data whenever the active user changes
  // (login, logout, or switching accounts).
  useEffect(() => {
    setPrefsState(getPrefs(ns));
    setHistory(getHistory(ns));
    setBests(getBests(ns));
    setStreak(getStreak(ns));
    setWeakspots(getWeakspots(ns));
    setLessonProgress(getLessonProgress(ns));
    setDailyCompletedState(getDailyCompletion(ns) === getDailyChallengeId());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ns]);

  const clearResultState = useCallback(() => {
    setResult(null);
    setInsight(null);
    setIsNewBest(false);
    setLessonResult(null);
    setTestKey((k) => k + 1);
  }, []);

  const changeMode = useCallback(
    (partial) => {
      let next = partial;
      if (partial.type === "quote") next = { type: "quote", text: getRandomQuote() };
      baseModeRef.current = next;
      setIsDrill(false);
      setIsDailyChallenge(false);
      setCurrentLesson(null);
      clearResultState();
      setMode(next);
    },
    [clearResultState]
  );

  const handleFinish = useCallback(() => {
    const r = engine.results();
    setResult(r);

    const { insight: newInsight, updatedWeakspots } = analyzeSession(r, weakspots, prefs.mentorTone);
    setInsight(newInsight);
    setWeakspots(updatedWeakspots);
    updateWeakspots(updatedWeakspots, ns);

    const entry = {
      mode: currentLesson ? `lesson-${currentLesson.id}` : modeKey,
      wpm: r.wpm,
      accuracy: r.accuracy,
      durationSec: r.durationSec,
      date: new Date().toISOString(),
    };
    setHistory(addHistoryEntry(entry, ns));

    const { bests: newBests, isNewBest: nb } = updateBests(modeKey, r.wpm, ns);
    setBests(newBests);
    setIsNewBest(nb);
    setStreak(touchStreak(ns));

    if (isDailyChallenge) {
      const dayId = getDailyChallengeId();
      setDailyCompletion(dayId, ns);
      setDailyCompletedState(true);
    }

    if (currentLesson) {
      const stars = computeStars(r.accuracy, currentLesson.minAccuracy);
      const feedback = buildLessonFeedback(currentLesson, r.accuracy, stars, prefs.mentorTone);
      const nextLesson = getNextLesson(currentLesson.id);
      setLessonResult({ ...feedback, lesson: currentLesson, hasNext: Boolean(nextLesson) });
      setLessonProgress(updateLessonProgress(currentLesson.id, { passed: feedback.passed, accuracy: r.accuracy, stars }, ns));
    }
  }, [engine, weakspots, prefs.mentorTone, modeKey, isDailyChallenge, currentLesson, ns]);

  useEffect(() => {
    handledFinishRef.current = false;
  }, [testKey, mode.type, mode.value, mode.text]);

  useEffect(() => {
    if (engine.status === "finished" && !handledFinishRef.current) {
      handledFinishRef.current = true;
      handleFinish();
    }
  }, [engine.status, handleFinish]);

  const retrySame = useCallback(() => {
    engine.reset();
    clearResultState();
  }, [engine, clearResultState]);

  const startNewTest = useCallback(() => {
    if (isDrill || isDailyChallenge) {
      changeMode(baseModeRef.current);
      return;
    }
    if (mode.type === "quote") {
      changeMode({ type: "quote" });
      return;
    }
    engine.reset();
    clearResultState();
  }, [isDrill, isDailyChallenge, mode.type, changeMode, engine, clearResultState]);

  const handleTryDrill = useCallback(
    (drill) => {
      const drillWords = buildDrillWords(drill, COMMON_WORDS);
      if (drillWords.length === 0) {
        startNewTest();
        return;
      }
      setIsDrill(true);
      setIsDailyChallenge(false);
      setCurrentLesson(null);
      clearResultState();
      setMode({ type: "custom", text: drillWords.join(" ") });
    },
    [startNewTest, clearResultState]
  );

  const handleStartDaily = useCallback(() => {
    const { words: dailyWords } = getDailyChallengeWords();
    setIsDrill(false);
    setIsDailyChallenge(true);
    setCurrentLesson(null);
    clearResultState();
    setMode({ type: "custom", text: dailyWords.join(" ") });
  }, [clearResultState]);

  const handleStartLesson = useCallback(
    (lesson) => {
      setIsDrill(false);
      setIsDailyChallenge(false);
      setCurrentLesson(lesson);
      clearResultState();
      setMode({ type: "custom", text: lesson.generate().join(" ") });
      setView("test");
    },
    [clearResultState]
  );

  const handleNextLesson = useCallback(() => {
    const next = currentLesson ? getNextLesson(currentLesson.id) : null;
    if (next) handleStartLesson(next);
  }, [currentLesson, handleStartLesson]);

  const handleBackToLearn = useCallback(() => {
    setCurrentLesson(null);
    clearResultState();
    setView("learn");
  }, [clearResultState]);

  const handleCustomSubmit = useCallback(
    (text) => {
      setCustomOpen(false);
      changeMode({ type: "custom", text });
    },
    [changeMode]
  );

  const handlePrefsChange = useCallback(
    (next) => {
      setPrefsState(next);
      persistPrefs(next, ns);
    },
    [ns]
  );

  const handleAuthenticated = useCallback((sessionUser) => {
    migrateGuestDataTo(sessionUser.userId); // carry over guest progress on first login/signup
    setUser(sessionUser);
    setAuthOpen(false);
  }, []);

  const handleSignOut = useCallback(() => {
    authSignOut();
    setUser(null);
    setView("test");
  }, []);

  // Global keyboard shortcuts — skip while an input/textarea has focus.
  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "?") {
        setShortcutsOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setShortcutsOpen(false);
        setCustomOpen(false);
        setAuthOpen(false);
        return;
      }
      if (view === "test" && !result && /^[1-4]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const target = MODE_KEYS[idx];
        if (!target) return;
        if (target === "custom") setCustomOpen(true);
        else if (target === "quote") changeMode({ type: "quote" });
        else changeMode({ type: target, value: target === "time" ? 30 : 25 });
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [view, result, changeMode]);

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-10" style={{ background: "var(--ink)" }}>
      <Header
        mode={mode}
        setMode={changeMode}
        view={view}
        setView={setView}
        streak={streak}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenCustom={() => setCustomOpen(true)}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="w-full flex-1 flex flex-col items-center justify-center">
        {view === "test" && engine.status === "idle" && !result && !isDrill && !isDailyChallenge && !currentLesson && (
          <DailyChallengeBanner completed={dailyCompleted} onStart={handleStartDaily} />
        )}

        {view === "learn" ? (
          <Learn progress={lessonProgress} onStartLesson={handleStartLesson} />
        ) : view === "dashboard" ? (
          <Dashboard history={history} bests={bests} streak={streak} weakspots={weakspots} mentorTone={prefs.mentorTone} />
        ) : result ? (
          <ResultsScreen
            result={result}
            insight={insight}
            isNewBest={isNewBest}
            onTryDrill={handleTryDrill}
            onRestart={currentLesson ? () => handleStartLesson(currentLesson) : retrySame}
            onNewTest={startNewTest}
            isDrill={isDrill}
            isDailyChallenge={isDailyChallenge}
            lessonResult={lessonResult}
            onNextLesson={handleNextLesson}
            onBackToLearn={handleBackToLearn}
          />
        ) : (
          <TestScreen key={testKey} engine={engine} mode={mode} onRestart={currentLesson ? () => handleStartLesson(currentLesson) : retrySame} prefs={prefs} />
        )}
      </main>

      <footer className="mt-10 text-xs" style={{ color: "var(--parchment-dim)" }}>
        typoholic — your typing mentor, not just a stopwatch
      </footer>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} prefs={prefs} onChange={handlePrefsChange} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <CustomTextModal open={customOpen} onClose={() => setCustomOpen(false)} onSubmit={handleCustomSubmit} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={handleAuthenticated} />
    </div>
  );
}
