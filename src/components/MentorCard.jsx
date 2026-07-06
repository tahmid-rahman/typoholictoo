import { AnimatePresence, motion } from "framer-motion";

export default function MentorCard({ insight, onTryDrill }) {
  if (!insight) return null;
  const isPraise = insight.type === "praise";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={insight.type + (insight.target || "")}
        className="relative rounded-xl p-6"
        style={{
          background: "var(--ink-elevated)",
          borderLeft: `3px solid ${isPraise ? "var(--correct)" : "var(--amber)"}`,
        }}
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-start gap-3">
          <motion.div
            className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-display text-lg"
            style={{
              background: isPraise ? "rgba(127,191,156,0.15)" : "rgba(232,163,61,0.15)",
              color: isPraise ? "var(--correct)" : "var(--amber)",
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
          >
            {isPraise ? "✓" : "◆"}
          </motion.div>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide mb-1" style={{ color: "var(--parchment-dim)" }}>
              Mentor note
            </p>
            <p className="font-display text-lg leading-snug" style={{ color: "var(--parchment)" }}>
              {insight.text}
            </p>
            {insight.drill && (
              <motion.button
                onClick={() => onTryDrill(insight.drill)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="mt-4 px-4 py-2 rounded-lg text-sm font-medium"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
              >
                {insight.drillLabel} →
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
