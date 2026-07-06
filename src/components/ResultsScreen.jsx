import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { toPng } from "html-to-image";
import MentorCard from "./MentorCard.jsx";

function WpmSparkline({ series }) {
  if (!series || series.length < 2) return null;
  const w = 600;
  const h = 120;
  const max = Math.max(...series.map((p) => p.wpm), 10);
  const points = series
    .map((p, i) => {
      const x = (i / (series.length - 1)) * w;
      const y = h - (p.wpm / max) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28">
      <polyline points={points} fill="none" stroke="var(--amber)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CountUpStat({ value, suffix = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: value,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(obj.val)}${suffix}`;
      },
    });
    return () => tween.kill();
  }, [value, suffix]);

  return <div ref={ref} className="font-mono text-4xl font-bold" style={{ color: "var(--parchment)" }}>0{suffix}</div>;
}

function Confetti() {
  const pieces = Array.from({ length: 24 });
  const colors = ["var(--amber)", "var(--correct)", "var(--error)"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((_, i) => {
        const x = Math.random() * 100;
        const delay = Math.random() * 0.3;
        const color = colors[i % colors.length];
        return (
          <motion.span
            key={i}
            className="absolute w-1.5 h-3 rounded-sm"
            style={{ left: `${x}%`, top: "-10px", background: color }}
            initial={{ y: -10, opacity: 1, rotate: 0 }}
            animate={{ y: 220, opacity: 0, rotate: 220 + Math.random() * 200 }}
            transition={{ duration: 1.4 + Math.random() * 0.6, delay, ease: "easeIn" }}
          />
        );
      })}
    </div>
  );
}

function LessonFeedback({ lessonResult }) {
  const { passed, stars, text, lesson } = lessonResult;
  return (
    <motion.div
      className="relative rounded-xl p-6"
      style={{
        background: "var(--ink-elevated)",
        borderLeft: `3px solid ${passed ? "var(--correct)" : "var(--error)"}`,
      }}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-start gap-3">
        <div
          className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-lg"
          style={{
            background: passed ? "rgba(127,191,156,0.15)" : "rgba(226,99,122,0.15)",
            color: passed ? "var(--correct)" : "var(--error)",
          }}
        >
          {passed ? "✓" : "↻"}
        </div>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide mb-1" style={{ color: "var(--parchment-dim)" }}>
            {lesson.title}
          </p>
          <p className="font-display text-lg leading-snug mb-2" style={{ color: "var(--parchment)" }}>
            {text}
          </p>
          <span className="font-mono text-sm" style={{ color: "var(--amber)" }}>
            {"★".repeat(stars)}{"☆".repeat(3 - stars)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function ResultsScreen({
  result, insight, isNewBest, onTryDrill, onRestart, onNewTest, isDrill, isDailyChallenge,
  lessonResult, onNextLesson, onBackToLearn,
}) {
  const cardRef = useRef(null);
  const [sharing, setSharing] = useState(false);

  const stats = [
    { label: "wpm", value: result.wpm },
    { label: "accuracy", value: result.accuracy, suffix: "%" },
    { label: "raw wpm", value: result.rawWpm },
    { label: "time", value: result.durationSec, suffix: "s" },
  ];

  const handleShare = async () => {
    if (!cardRef.current) return;
    setSharing(true);
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = "typoholic-result.png";
      link.href = dataUrl;
      link.click();
    } catch {
      // canvas export can fail on some browsers (e.g. tainted canvas) — fail quietly
    } finally {
      setSharing(false);
    }
  };

  return (
    <motion.div
      className="w-full max-w-3xl mx-auto relative"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {isNewBest && <Confetti />}

      <div ref={cardRef} className="rounded-xl p-6" style={{ background: "var(--ink)" }}>
        {lessonResult ? (
          <div className="text-center mb-3 text-xs uppercase tracking-wide" style={{ color: "var(--amber)" }}>
            Lesson result
          </div>
        ) : (isDrill || isDailyChallenge) && (
          <div className="text-center mb-3 text-xs uppercase tracking-wide" style={{ color: "var(--amber)" }}>
            {isDailyChallenge ? "Daily challenge result" : "Mentor drill result"}
          </div>
        )}

        {isNewBest && (
          <motion.div
            className="text-center mb-4 font-display text-lg"
            style={{ color: "var(--amber)" }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.2 }}
          >
            ✦ new personal best!
          </motion.div>
        )}

        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              className="text-center"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.3 }}
            >
              <CountUpStat value={s.value} suffix={s.suffix || ""} />
              <div className="text-xs uppercase tracking-wide mt-1" style={{ color: "var(--parchment-dim)" }}>
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mb-2 rounded-xl p-4" style={{ background: "var(--ink-soft)" }}>
          <WpmSparkline series={result.wpmSeries} />
        </div>

        <div className="text-center text-xs mt-2" style={{ color: "var(--parchment-dim)" }}>
          typoholic.app
        </div>
      </div>

      <div className="my-6">
        {lessonResult ? <LessonFeedback lessonResult={lessonResult} /> : <MentorCard insight={insight} onTryDrill={onTryDrill} />}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {lessonResult ? (
          <>
            <button
              onClick={onBackToLearn}
              className="px-5 py-2.5 rounded-lg font-medium"
              style={{ background: "var(--ink-elevated)", color: "var(--parchment)" }}
            >
              Back to lessons
            </button>
            <button
              onClick={onRestart}
              className="px-5 py-2.5 rounded-lg font-medium"
              style={{ background: "var(--ink-elevated)", color: "var(--parchment)" }}
            >
              Retry lesson
            </button>
            {lessonResult.passed && lessonResult.hasNext && (
              <button
                onClick={onNextLesson}
                className="px-5 py-2.5 rounded-lg font-medium"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
              >
                Next lesson →
              </button>
            )}
          </>
        ) : (
          <>
            <button
              onClick={onRestart}
              className="px-5 py-2.5 rounded-lg font-medium"
              style={{ background: "var(--ink-elevated)", color: "var(--parchment)" }}
            >
              Retry same test
            </button>
            <button
              onClick={onNewTest}
              className="px-5 py-2.5 rounded-lg font-medium"
              style={{ background: "var(--amber)", color: "var(--ink)" }}
            >
              New test
            </button>
            <button
              onClick={handleShare}
              disabled={sharing}
              className="px-5 py-2.5 rounded-lg font-medium disabled:opacity-50"
              style={{ background: "var(--ink-elevated)", color: "var(--parchment)" }}
            >
              {sharing ? "Saving…" : "Share result"}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
