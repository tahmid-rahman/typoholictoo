import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function DailyChallengeBanner({ completed, onStart }) {
  const shineRef = useRef(null);

  useEffect(() => {
    if (!shineRef.current) return;
    const tween = gsap.fromTo(
      shineRef.current,
      { xPercent: -120 },
      { xPercent: 220, duration: 2.6, repeat: -1, ease: "power1.inOut", repeatDelay: 1.2 }
    );
    return () => tween.kill();
  }, []);

  return (
    <button
      onClick={onStart}
      className="relative w-full max-w-4xl mx-auto mb-6 overflow-hidden rounded-xl px-5 py-3 flex items-center justify-between text-left"
      style={{ background: "var(--ink-soft)", border: "1px solid var(--ring)" }}
    >
      <div
        ref={shineRef}
        className="absolute top-0 left-0 h-full w-1/4 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent, var(--ring), transparent)",
        }}
      />
      <div className="relative z-10 flex items-center gap-3">
        <span className="text-xl">{completed ? "✅" : "🎯"}</span>
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--parchment)" }}>
            {completed ? "Daily challenge complete" : "Today's daily challenge"}
          </p>
          <p className="text-xs" style={{ color: "var(--parchment-dim)" }}>
            {completed ? "Come back tomorrow for a new one" : "Same test for everyone today — see how you stack up"}
          </p>
        </div>
      </div>
      <span className="relative z-10 text-sm font-medium" style={{ color: "var(--amber)" }}>
        {completed ? "Retry →" : "Start →"}
      </span>
    </button>
  );
}
