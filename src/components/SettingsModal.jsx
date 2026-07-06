import { AnimatePresence, motion } from "framer-motion";
import { THEMES } from "../data/themes.js";
import { SOUND_PACKS, playKeySound } from "../engine/sound.js";

const TONES = [
  { key: "encouraging", label: "Encouraging" },
  { key: "neutral", label: "Neutral" },
  { key: "drill-sergeant", label: "Drill Sergeant" },
];

export default function SettingsModal({ open, onClose, prefs, onChange }) {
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
            className="relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl p-6"
            style={{ background: "var(--ink-elevated)" }}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl" style={{ color: "var(--parchment)" }}>Settings</h2>
              <button onClick={onClose} className="text-sm px-2 py-1 rounded-lg" style={{ color: "var(--parchment-dim)" }}>
                esc ✕
              </button>
            </div>

            <div className="space-y-6">
              <section>
                <label className="text-xs uppercase tracking-wide" style={{ color: "var(--parchment-dim)" }}>Theme</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {Object.entries(THEMES).map(([key, t]) => (
                    <button
                      key={key}
                      onClick={() => onChange({ ...prefs, theme: key })}
                      className="text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2"
                      style={{
                        background: prefs.theme === key ? "var(--ring)" : "var(--ink-soft)",
                        color: "var(--parchment)",
                        border: prefs.theme === key ? "1px solid var(--amber)" : "1px solid transparent",
                      }}
                    >
                      <span className="flex -space-x-1">
                        <span className="w-3 h-3 rounded-full border border-black/20" style={{ background: t.vars["--ink"] }} />
                        <span className="w-3 h-3 rounded-full border border-black/20" style={{ background: t.vars["--amber"] }} />
                      </span>
                      {t.label}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <label className="text-xs uppercase tracking-wide" style={{ color: "var(--parchment-dim)" }}>Sound</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {Object.entries(SOUND_PACKS).map(([key, pack]) => (
                    <button
                      key={key}
                      onClick={() => {
                        onChange({ ...prefs, soundPack: key });
                        if (key !== "off") playKeySound(key);
                      }}
                      className="px-3 py-2 rounded-lg text-sm text-left"
                      style={{
                        background: prefs.soundPack === key ? "var(--amber)" : "var(--ink-soft)",
                        color: prefs.soundPack === key ? "var(--ink)" : "var(--parchment)",
                      }}
                    >
                      {pack.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs mt-2" style={{ color: "var(--parchment-dim)" }}>Tap a pack to preview it.</p>
              </section>

              <section>
                <label className="text-xs uppercase tracking-wide" style={{ color: "var(--parchment-dim)" }}>Mentor tone</label>
                <div className="flex gap-2 mt-2">
                  {TONES.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => onChange({ ...prefs, mentorTone: t.key })}
                      className="px-3 py-1.5 rounded-lg text-sm flex-1"
                      style={{
                        background: prefs.mentorTone === t.key ? "var(--amber)" : "var(--ink-soft)",
                        color: prefs.mentorTone === t.key ? "var(--ink)" : "var(--parchment-dim)",
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <ToggleRow label="Punctuation" checked={prefs.punctuation} onChange={(v) => onChange({ ...prefs, punctuation: v })} />
                <ToggleRow label="Numbers" checked={prefs.numbers} onChange={(v) => onChange({ ...prefs, numbers: v })} />
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm" style={{ color: "var(--parchment)" }}>{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className="w-11 h-6 rounded-full relative transition-colors"
        style={{ background: checked ? "var(--amber)" : "var(--ink-soft)" }}
        aria-pressed={checked}
      >
        <motion.span
          className="absolute top-0.5 w-5 h-5 rounded-full"
          style={{ background: "var(--ink)" }}
          animate={{ left: checked ? "22px" : "2px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}
