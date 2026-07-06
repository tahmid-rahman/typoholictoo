import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { signIn, signUp } from "../lib/authClient.js";

export default function AuthModal({ open, onClose, onAuthenticated }) {
  const [mode, setMode] = useState("signin"); // signin | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEmail("");
    setPassword("");
    setName("");
    setError("");
    setBusy(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { user } = mode === "signup" ? await signUp({ email, password, name }) : await signIn({ email, password });
      onAuthenticated(user);
      reset();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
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
            <h2 className="font-display text-xl mb-1" style={{ color: "var(--parchment)" }}>
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h2>
            <p className="text-sm mb-5" style={{ color: "var(--parchment-dim)" }}>
              {mode === "signup" ? "Track progress across devices — starts free." : "Log in to sync your progress."}
            </p>

            <form onSubmit={submit} className="space-y-3">
              {mode === "signup" && (
                <input
                  type="text"
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--ink-soft)", color: "var(--parchment)" }}
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={{ background: "var(--ink-soft)", color: "var(--parchment)" }}
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                style={{ background: "var(--ink-soft)", color: "var(--parchment)" }}
              />

              {error && <p className="text-sm" style={{ color: "var(--error)" }}>{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
              >
                {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
              </button>
            </form>

            <button
              onClick={() => { setError(""); setMode(mode === "signup" ? "signin" : "signup"); }}
              className="w-full text-center text-xs mt-4"
              style={{ color: "var(--parchment-dim)" }}
            >
              {mode === "signup" ? "Already have an account? Log in" : "New here? Create an account"}
            </button>

            <p className="text-center text-xs mt-3" style={{ color: "var(--parchment-dim)", opacity: 0.7 }}>
              Stored locally in this browser for now — see README for backend setup.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
