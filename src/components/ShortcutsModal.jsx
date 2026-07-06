import { AnimatePresence, motion } from "framer-motion";

const SHORTCUTS = [
  { key: "Tab", desc: "Restart the current test" },
  { key: "Esc", desc: "Close any open panel" },
  { key: "?", desc: "Show this shortcuts panel" },
  { key: "1 / 2 / 3 / 4", desc: "Switch test mode (time, words, quote, custom)" },
];

export default function ShortcutsModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.55)" }} />
          <motion.div
            className="relative w-full max-w-sm rounded-2xl p-6"
            style={{ background: "var(--ink-elevated)" }}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl mb-4" style={{ color: "var(--parchment)" }}>Shortcuts</h2>
            <div className="space-y-3">
              {SHORTCUTS.map((s) => (
                <div key={s.key} className="flex items-center justify-between text-sm">
                  <span style={{ color: "var(--parchment-dim)" }}>{s.desc}</span>
                  <kbd className="px-2 py-1 rounded font-mono text-xs" style={{ background: "var(--ink-soft)", color: "var(--amber)" }}>
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
