import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function CustomTextModal({ open, onClose, onSubmit }) {
  const [text, setText] = useState("");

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
            className="relative w-full max-w-lg rounded-2xl p-6"
            style={{ background: "var(--ink-elevated)" }}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl mb-3" style={{ color: "var(--parchment)" }}>Paste your own text</h2>
            <p className="text-sm mb-3" style={{ color: "var(--parchment-dim)" }}>
              Practice on real content — an email you write often, a passage from a book, anything.
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder="Paste or type text here…"
              className="w-full rounded-lg p-3 text-sm font-mono outline-none resize-none"
              style={{ background: "var(--ink-soft)", color: "var(--parchment)" }}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm" style={{ color: "var(--parchment-dim)" }}>
                Cancel
              </button>
              <button
                disabled={!text.trim()}
                onClick={() => {
                  if (!text.trim()) return;
                  onSubmit(text.trim());
                  setText("");
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
              >
                Start typing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
