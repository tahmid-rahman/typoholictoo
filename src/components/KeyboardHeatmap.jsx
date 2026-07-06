import { motion } from "framer-motion";

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const ROW_OFFSET = [0, 14, 28]; // px, mimics real keyboard stagger

function errorColor(rate) {
  // 0 -> ink-soft (no data / clean), 1 -> error red, interpolated through amber
  if (rate == null) return "var(--ink-soft)";
  if (rate < 0.05) return "var(--correct)";
  if (rate < 0.15) return "var(--ink-elevated)";
  if (rate < 0.3) return "var(--amber)";
  return "var(--error)";
}

export default function KeyboardHeatmap({ weakspots }) {
  const keys = weakspots?.keys || {};

  return (
    <div>
      <div className="flex flex-col items-center gap-1.5">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1.5" style={{ marginLeft: ROW_OFFSET[ri] }}>
            {row.map((k) => {
              const stat = keys[k];
              const rate = stat && stat.samples >= 5 ? stat.rate : null;
              return (
                <motion.div
                  key={k}
                  whileHover={{ scale: 1.12 }}
                  className="w-9 h-9 rounded-md flex items-center justify-center text-xs font-mono uppercase cursor-default"
                  style={{ background: errorColor(rate), color: rate && rate >= 0.15 ? "var(--ink)" : "var(--parchment-dim)" }}
                  title={rate != null ? `${k}: ${Math.round(rate * 100)}% error rate (${stat.samples} samples)` : `${k}: not enough data yet`}
                >
                  {k}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 mt-4 text-xs" style={{ color: "var(--parchment-dim)" }}>
        <LegendDot color="var(--correct)" label="clean" />
        <LegendDot color="var(--ink-elevated)" label="minor" />
        <LegendDot color="var(--amber)" label="watch" />
        <LegendDot color="var(--error)" label="weak" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: color }} />
      {label}
    </span>
  );
}
