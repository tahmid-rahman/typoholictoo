import { motion } from "framer-motion";
import { buildWeeklySummary } from "../engine/mentor.js";
import KeyboardHeatmap from "./KeyboardHeatmap.jsx";

function TrendChart({ history }) {
  if (history.length < 2) {
    return (
      <p className="text-sm" style={{ color: "var(--parchment-dim)" }}>
        Complete a few more tests to see your trend line.
      </p>
    );
  }
  const w = 600;
  const h = 160;
  const recent = history.slice(-30);
  const max = Math.max(...recent.map((r) => r.wpm), 10);
  const points = recent
    .map((r, i) => {
      const x = (i / (recent.length - 1)) * w;
      const y = h - (r.wpm / max) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40">
      <polyline points={points} fill="none" stroke="var(--amber)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Dashboard({ history, bests, streak, weakspots, mentorTone }) {
  const totalTests = history.length;
  const totalMinutes = Math.round(history.reduce((a, h) => a + (h.durationSec || 0), 0) / 60);
  const avgAcc = totalTests ? Math.round(history.reduce((a, h) => a + h.accuracy, 0) / totalTests) : 0;
  const weekly = buildWeeklySummary(history, weakspots, mentorTone);

  const topWeakKeys = Object.entries(weakspots.keys || {})
    .filter(([, v]) => v.samples >= 5)
    .sort((a, b) => b[1].rate - a[1].rate)
    .slice(0, 5);

  const card = (delay) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <div className="w-full max-w-3xl mx-auto">
      <motion.div className="grid grid-cols-4 gap-4 mb-8" {...card(0)}>
        {[
          { label: "tests taken", value: totalTests },
          { label: "avg accuracy", value: `${avgAcc}%` },
          { label: "time typed", value: `${totalMinutes}m` },
          { label: "best streak", value: streak.longest },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <div className="font-mono text-3xl font-bold" style={{ color: "var(--parchment)" }}>
              {s.value}
            </div>
            <div className="text-xs uppercase tracking-wide mt-1" style={{ color: "var(--parchment-dim)" }}>
              {s.label}
            </div>
          </div>
        ))}
      </motion.div>

      {weekly && (
        <motion.div className="rounded-xl p-5 mb-6" style={{ background: "var(--ink-elevated)", borderLeft: "3px solid var(--amber)" }} {...card(0.05)}>
          <h3 className="font-display text-lg mb-2" style={{ color: "var(--parchment)" }}>
            This week
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--parchment-dim)" }}>
            {weekly.text}
          </p>
        </motion.div>
      )}

      <motion.div className="rounded-xl p-5 mb-6" style={{ background: "var(--ink-soft)" }} {...card(0.1)}>
        <h3 className="font-display text-lg mb-3" style={{ color: "var(--parchment)" }}>
          WPM over time
        </h3>
        <TrendChart history={history} />
      </motion.div>

      <motion.div className="rounded-xl p-5 mb-6" style={{ background: "var(--ink-soft)" }} {...card(0.15)}>
        <h3 className="font-display text-lg mb-3" style={{ color: "var(--parchment)" }}>
          Personal bests
        </h3>
        <div className="flex flex-wrap gap-3">
          {Object.entries(bests).length === 0 && (
            <p className="text-sm" style={{ color: "var(--parchment-dim)" }}>No personal bests yet — finish a test to set one.</p>
          )}
          {Object.entries(bests).map(([mode, wpm]) => (
            <div key={mode} className="px-3 py-2 rounded-lg font-mono text-sm" style={{ background: "var(--ink-elevated)" }}>
              <span style={{ color: "var(--parchment-dim)" }}>{mode}</span>{" "}
              <span style={{ color: "var(--amber)" }}>{wpm} wpm</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div className="rounded-xl p-5 mb-6" style={{ background: "var(--ink-soft)" }} {...card(0.18)}>
        <h3 className="font-display text-lg mb-1" style={{ color: "var(--parchment)" }}>
          Keyboard heatmap
        </h3>
        <p className="text-xs mb-4" style={{ color: "var(--parchment-dim)" }}>
          Hover a key to see its error rate. Built from your last several sessions.
        </p>
        <KeyboardHeatmap weakspots={weakspots} />
      </motion.div>

      <motion.div className="rounded-xl p-5" style={{ background: "var(--ink-soft)" }} {...card(0.2)}>
        <h3 className="font-display text-lg mb-3" style={{ color: "var(--parchment)" }}>
          Weak spots your mentor is watching
        </h3>
        {topWeakKeys.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--parchment-dim)" }}>
            No recurring weak spots detected yet — keep typing to build a profile.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {topWeakKeys.map(([key, stat]) => (
              <div
                key={key}
                className="px-3 py-1.5 rounded-lg font-mono text-sm"
                style={{ background: "var(--ink-elevated)", color: "var(--error)" }}
              >
                "{key}" — {Math.round(stat.rate * 100)}% error rate
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
