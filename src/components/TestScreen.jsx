import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { playKeySound, playErrorSound } from "../engine/sound.js";
export default function TestScreen({ engine, mode, onRestart, prefs }) {
  const { words, typed, wordIndex, completedWords, timeLeft, handleInput, status } = engine;
  const inputRef = useRef(null);
  const caretRef = useRef(null);
  const wordRefs = useRef({});

  useEffect(() => {
    inputRef.current?.focus();
  }, [mode]);

  // Position the caret using the actual rendered character spans. Handles the
  // "typed past the end of the word" case correctly by falling back to the
  // right edge of the last rendered span instead of indexing out of bounds.
  useEffect(() => {
    const activeWordEl = wordRefs.current[wordIndex];
    if (!activeWordEl || !caretRef.current) return;
    const spans = activeWordEl.querySelectorAll("span[data-char]");
    if (spans.length === 0) return;
    const parentRect = activeWordEl.closest(".word-area").getBoundingClientRect();

    let rect;
    if (typed.length < spans.length) {
      rect = spans[typed.length].getBoundingClientRect();
      caretRef.current.style.left = `${rect.left - parentRect.left}px`;
    } else {
      rect = spans[spans.length - 1].getBoundingClientRect();
      caretRef.current.style.left = `${rect.right - parentRect.left}px`;
    }
    caretRef.current.style.top = `${rect.top - parentRect.top}px`;
    caretRef.current.style.height = `${rect.height}px`;
  }, [typed, wordIndex, words]);

  const onKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      onRestart();
      return;
    }
    if (e.key === "Backspace") {
      const currentTarget = words[wordIndex] || "";
      const wasCorrectSoFar = typed === currentTarget.slice(0, typed.length);
      const value = typed.slice(0, -1);
      handleInput(value, true);
      if (prefs?.soundPack && prefs.soundPack !== "off" && !wasCorrectSoFar) playErrorSound(prefs.soundPack);
      e.preventDefault();
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      if (typed.length === 0) return;
      handleInput(typed + " ", false);
      if (prefs?.soundPack && prefs.soundPack !== "off") playKeySound(prefs.soundPack);
      return;
    }
    if (e.key.length === 1) {
      const currentTarget = words[wordIndex] || "";
      const expected = currentTarget[typed.length];
      if (prefs?.soundPack && prefs.soundPack !== "off") {
        if (e.key === expected) playKeySound(prefs.soundPack);
        else playErrorSound(prefs.soundPack);
      }
      handleInput(typed + e.key, false);
      e.preventDefault();
    }
  };

  return (
    <motion.div
      className="w-full max-w-4xl mx-auto"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between mb-6 h-8">
        {mode.type === "time" && (
          <div className="font-mono text-2xl" style={{ color: "var(--amber)" }}>
            {timeLeft}s
          </div>
        )}
        {(mode.type === "words" || mode.type === "quote" || mode.type === "custom") && (
          <div className="font-mono text-lg" style={{ color: "var(--parchment-dim)" }}>
            {wordIndex}/{words.length}
          </div>
        )}
        <div className="text-sm" style={{ color: "var(--parchment-dim)" }}>
          press <kbd className="px-1.5 py-0.5 rounded" style={{ background: "var(--ink-elevated)" }}>tab</kbd> to restart
        </div>
      </div>

      <div
        className="word-area relative font-mono text-2xl leading-relaxed select-none outline-none rounded-xl p-6"
        style={{ background: "var(--ink-soft)", minHeight: "160px" }}
        onClick={() => inputRef.current?.focus()}
      >
        <motion.div
          ref={caretRef}
          className="absolute w-0.5 rounded"
          style={{ background: "var(--amber)" }}
          animate={{ opacity: [1, 1, 0.15, 0.15, 1] }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear", times: [0, 0.4, 0.5, 0.9, 1] }}
        />
        <div className="flex flex-wrap gap-x-3 gap-y-2">
          {words.slice(0, Math.max(wordIndex + 15, 20)).map((word, wi) => {
            const isPast = wi < wordIndex;
            const isCurrent = wi === wordIndex;
            const completed = completedWords[wi];
            const overflowCount = isCurrent ? Math.max(0, typed.length - word.length) : 0;

            return (
              <span key={wi} ref={(el) => (wordRefs.current[wi] = el)} className="relative">
                {word.split("").map((ch, ci) => {
                  let color = "var(--parchment-dim)";
                  if (isPast && completed) {
                    color = completed.typed[ci] === ch ? "var(--correct)" : "var(--error)";
                  } else if (isCurrent && ci < typed.length) {
                    color = typed[ci] === ch ? "var(--correct)" : "var(--error)";
                  }
                  return (
                    <span key={ci} data-char style={{ color }}>
                      {ch}
                    </span>
                  );
                })}
                {Array.from({ length: overflowCount }).map((_, oi) => (
                  <span key={`ov-${oi}`} data-char style={{ color: "var(--error)" }}>
                    {typed[word.length + oi]}
                  </span>
                ))}
              </span>
            );
          })}
        </div>
      </div>

      <input
        ref={inputRef}
        className="opacity-0 absolute -z-10"
        value=""
        onChange={() => {}}
        onKeyDown={onKeyDown}
        autoFocus
      />

      <p className="text-center mt-4 text-sm" style={{ color: "var(--parchment-dim)" }}>
        {status === "idle" ? "start typing to begin" : status === "running" ? "keep going…" : ""}
      </p>
    </motion.div>
  );
}
