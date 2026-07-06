import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];

const MODE_TABS = [
  { key: "time", label: "time" },
  { key: "words", label: "words" },
  { key: "quote", label: "quote" },
  { key: "custom", label: "custom" },
];

export default function Header({
  mode, setMode, view, setView, streak,
  onOpenSettings, onOpenShortcuts, onOpenCustom,
  user, onOpenAuth, onSignOut,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full max-w-4xl mx-auto flex flex-col items-center gap-6 mb-10">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
        <a href="/" title="Home" className="flex items-center gap-2" aria-label="Home">
          <span className="font-display text-2xl font-semibold" style={{ color: "var(--parchment)" }}>
            TypoHolic
          </span>
          <span className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--ink-elevated)", color: "var(--amber)" }}>
            beta
          </span>
        </a>
        </div>

        <nav className="flex items-center gap-1">
          {[
            { key: "test", label: "type" },
            { key: "learn", label: "learn" },
            { key: "dashboard", label: "progress" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: view === item.key ? "var(--ink-elevated)" : "transparent",
                color: view === item.key ? "var(--amber)" : "var(--parchment-dim)",
              }}
            >
              {item.label}
            </button>
          ))}

          {streak.current > 0 && (
            <div className="ml-2 flex items-center gap-1 text-sm" style={{ color: "var(--parchment-dim)" }}>
              <span style={{ color: "var(--amber)" }}>🔥</span>
              {streak.current}
            </div>
          )}

          <button
            onClick={onOpenShortcuts}
            className="ml-2 w-8 h-8 rounded-lg flex items-center justify-center text-sm"
            style={{ background: "var(--ink-elevated)", color: "var(--parchment-dim)" }}
            title="Keyboard shortcuts"
            aria-label="Keyboard shortcuts"
          >
            ?
          </button>
          <motion.button
            onClick={onOpenSettings}
            whileHover={{ rotate: 35 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
            style={{ background: "var(--ink-elevated)", color: "var(--parchment-dim)" }}
            title="Settings"
            aria-label="Settings"
          >
            ⚙
          </motion.button>

          {user ? (
            <div className="relative ml-1">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
                title={user.name}
              >
                {user.name.charAt(0).toUpperCase()}
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="absolute right-0 mt-2 w-44 rounded-lg p-2 z-40"
                    style={{ background: "var(--ink-elevated)" }}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="px-2 py-1.5 text-xs" style={{ color: "var(--parchment-dim)" }}>
                      {user.email}
                    </div>
                    <button
                      onClick={() => { setMenuOpen(false); onSignOut(); }}
                      className="w-full text-left px-2 py-1.5 rounded text-sm"
                      style={{ color: "var(--parchment)" }}
                    >
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="ml-1 px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{ background: "var(--amber)", color: "var(--ink)" }}
            >
              Log in
            </button>
          )}
        </nav>
      </div>

      {view === "test" && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center rounded-lg overflow-hidden" style={{ background: "var(--ink-soft)" }}>
            {MODE_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  if (t.key === "custom") {
                    onOpenCustom();
                    return;
                  }
                  if (t.key === "quote") {
                    setMode({ type: "quote" });
                    return;
                  }
                  setMode({ type: t.key, value: t.key === "time" ? 30 : 25 });
                }}
                className="px-3 py-1.5 text-sm font-medium"
                style={{
                  background: mode.type === t.key ? "var(--ink-elevated)" : "transparent",
                  color: mode.type === t.key ? "var(--amber)" : "var(--parchment-dim)",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(mode.type === "time" || mode.type === "words") && (
            <>
              <div className="w-px h-5" style={{ background: "var(--ink-elevated)" }} />
              <div className="flex items-center gap-1">
                {(mode.type === "time" ? TIME_OPTIONS : WORD_OPTIONS).map((val) => (
                  <button
                    key={val}
                    onClick={() => setMode({ ...mode, value: val })}
                    className="px-3 py-1.5 rounded-lg text-sm font-mono"
                    style={{
                      background: mode.value === val ? "var(--ink-elevated)" : "transparent",
                      color: mode.value === val ? "var(--amber)" : "var(--parchment-dim)",
                    }}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
