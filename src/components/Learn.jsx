import { motion } from "framer-motion";
import { getLessonGroups, isLessonUnlocked } from "../data/lessons.js";

function Stars({ count }) {
  return (
    <span className="font-mono text-xs" style={{ color: count > 0 ? "var(--amber)" : "var(--parchment-dim)" }}>
      {"★".repeat(count)}
      {"☆".repeat(3 - count)}
    </span>
  );
}

export default function Learn({ progress, onStartLesson }) {
  const groups = getLessonGroups();

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="font-display text-2xl mb-2" style={{ color: "var(--parchment)" }}>Learn to type, one step at a time</h1>
        <p className="text-sm" style={{ color: "var(--parchment-dim)" }}>
          A guided path from home row to full sentences. Pass a lesson to unlock the next.
        </p>
      </div>

      {groups.map((group, gi) => (
        <motion.section
          key={group.name}
          className="mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: gi * 0.05, duration: 0.35 }}
        >
          <h2 className="text-xs uppercase tracking-wide mb-3" style={{ color: "var(--amber)" }}>{group.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {group.lessons.map((lesson) => {
              const state = progress[lesson.id];
              const unlocked = isLessonUnlocked(lesson.id, progress);
              const completed = Boolean(state?.completed);

              return (
                <motion.button
                  key={lesson.id}
                  disabled={!unlocked}
                  onClick={() => unlocked && onStartLesson(lesson)}
                  whileHover={unlocked ? { scale: 1.015 } : {}}
                  whileTap={unlocked ? { scale: 0.985 } : {}}
                  className="text-left rounded-xl p-4 relative overflow-hidden disabled:opacity-45"
                  style={{
                    background: completed ? "var(--ink-elevated)" : "var(--ink-soft)",
                    border: completed ? "1px solid var(--ring)" : "1px solid transparent",
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display text-base" style={{ color: "var(--parchment)" }}>
                      {unlocked ? lesson.title : "🔒 " + lesson.title}
                    </span>
                    {completed && <Stars count={state.stars} />}
                  </div>
                  <p className="text-xs" style={{ color: "var(--parchment-dim)" }}>
                    {unlocked ? lesson.desc : "Complete the previous lesson to unlock"}
                  </p>
                  {state?.attempts > 0 && (
                    <p className="text-xs mt-1" style={{ color: "var(--parchment-dim)", opacity: 0.7 }}>
                      Best accuracy: {Math.round(state.bestAccuracy)}%
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      ))}
    </div>
  );
}
