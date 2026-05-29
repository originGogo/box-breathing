"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, Square, Volume2, VolumeX, Trophy } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type BreathingMode = "box" | "478" | "55" | "custom";
type SessionDuration = 0 | 60 | 180 | 300; // 0 = infinite

interface PhaseDef {
  label: string;
  duration: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const MODES: { key: BreathingMode; label: string }[] = [
  { key: "box", label: "Box 4-4-4-4" },
  { key: "478", label: "4-7-8 Sleep" },
  { key: "55", label: "5-5 Coherent" },
  { key: "custom", label: "Custom" },
];

const SESSION_OPTIONS: { value: SessionDuration; label: string }[] = [
  { value: 60, label: "1 min" },
  { value: 180, label: "3 min" },
  { value: 300, label: "5 min" },
  { value: 0, label: "∞" },
];

// Phase → background color class (soft gradients)
const PHASE_BG: Record<string, string> = {
  Idle: "from-slate-50 to-slate-100",
  Inhale: "from-sky-50 to-blue-100",
  Hold: "from-indigo-50 to-violet-100",
  Exhale: "from-amber-50 to-orange-100",
};

// ─── localStorage helpers ────────────────────────────────────────────────────
const STORAGE_KEY = "breathe_stats";

interface BreathStats {
  totalMinutes: number;
  lastDate: string; // YYYY-MM-DD
  streak: number;
}

function loadStats(): BreathStats {
  if (typeof window === "undefined")
    return { totalMinutes: 0, lastDate: "", streak: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { totalMinutes: 0, lastDate: "", streak: 0 };
}

function saveSession(seconds: number): BreathStats {
  const stats = loadStats();
  const today = new Date().toISOString().slice(0, 10);
  stats.totalMinutes += seconds / 60;

  if (stats.lastDate !== today) {
    // Check if yesterday → streak continues
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .slice(0, 10);
    stats.streak = stats.lastDate === yesterday ? stats.streak + 1 : 1;
    stats.lastDate = today;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  return stats;
}

// ─── Chime (Web Audio API — no external files) ───────────────────────────────
function playChime(audioCtx: AudioContext) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.3);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.6);
}

// ─── Confetti (pure CSS-driven particles) ────────────────────────────────────
function Confetti() {
  const particles = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        color: ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#06b6d4"][i % 5],
        size: 6 + Math.random() * 6,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute animate-confetti rounded-sm"
          style={{
            left: `${p.left}%`,
            top: "-10px",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function BreathingVisualizer() {
  // State
  const [mode, setMode] = useState<BreathingMode>("box");
  const [isActive, setIsActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(4);
  const [muted, setMuted] = useState(false);
  const [sessionDuration, setSessionDuration] = useState<SessionDuration>(180);
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [stats, setStats] = useState<BreathStats>({
    totalMinutes: 0,
    lastDate: "",
    streak: 0,
  });
  const [sessionComplete, setSessionComplete] = useState(false);

  // Custom mode settings
  const [customInhale, setCustomInhale] = useState(4);
  const [customHold, setCustomHold] = useState(4);
  const [customExhale, setCustomExhale] = useState(4);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const prevPhaseIdxRef = useRef(0);

  // Load stats on mount
  useEffect(() => {
    setStats(loadStats());
  }, []);

  // Phase definitions per mode
  const phaseDefs: PhaseDef[] = useMemo(() => {
    switch (mode) {
      case "box":
        return [
          { label: "Inhale", duration: 4 },
          { label: "Hold", duration: 4 },
          { label: "Exhale", duration: 4 },
          { label: "Hold", duration: 4 },
        ];
      case "478":
        return [
          { label: "Inhale", duration: 4 },
          { label: "Hold", duration: 7 },
          { label: "Exhale", duration: 8 },
        ];
      case "55":
        return [
          { label: "Inhale", duration: 5 },
          { label: "Exhale", duration: 5 },
        ];
      case "custom":
        return [
          { label: "Inhale", duration: customInhale },
          ...(customHold > 0 ? [{ label: "Hold", duration: customHold }] : []),
          { label: "Exhale", duration: customExhale },
        ];
    }
  }, [mode, customInhale, customHold, customExhale]);

  // Reset on mode change
  useEffect(() => {
    setIsActive(false);
    setPhaseIdx(0);
    setTimeLeft(phaseDefs[0].duration);
    setSessionElapsed(0);
    setSessionComplete(false);
  }, [mode, phaseDefs]);

  // Play chime on phase transitions
  const playTransitionChime = useCallback(() => {
    if (muted) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    playChime(audioCtxRef.current);
  }, [muted]);

  // Core timer
  useEffect(() => {
    if (!isActive) return;

    const id = setInterval(() => {
      setSessionElapsed((e) => e + 1);
      setTimeLeft((t) => {
        if (t > 1) return t - 1;
        // Advance phase
        setPhaseIdx((idx) => {
          const nextIdx = (idx + 1) % phaseDefs.length;
          setTimeLeft(phaseDefs[nextIdx].duration);
          return nextIdx;
        });
        return 1; // will be overwritten by setTimeLeft inside setPhaseIdx
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isActive, phaseDefs]);

  // Play chime when phaseIdx changes (while active)
  useEffect(() => {
    if (isActive && phaseIdx !== prevPhaseIdxRef.current) {
      playTransitionChime();
    }
    prevPhaseIdxRef.current = phaseIdx;
  }, [phaseIdx, isActive, playTransitionChime]);

  // Session complete check
  useEffect(() => {
    if (!isActive || sessionDuration === 0) return;
    if (sessionElapsed >= sessionDuration) {
      // Session done!
      setIsActive(false);
      const updated = saveSession(sessionDuration);
      setStats(updated);
      setSessionComplete(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [isActive, sessionElapsed, sessionDuration]);

  const handleToggle = () => {
    if (isActive) {
      // Stop early — still count elapsed time
      setIsActive(false);
      if (sessionElapsed > 10) {
        const updated = saveSession(sessionElapsed);
        setStats(updated);
      }
      setPhaseIdx(0);
      setTimeLeft(phaseDefs[0].duration);
      setSessionElapsed(0);
      setSessionComplete(false);
    } else {
      setPhaseIdx(0);
      setTimeLeft(phaseDefs[0].duration);
      setSessionElapsed(0);
      setSessionComplete(false);
      setIsActive(true);
      // Ensure AudioContext is created on user gesture
      if (!audioCtxRef.current && !muted) {
        audioCtxRef.current = new AudioContext();
      }
    }
  };

  // Current phase info
  const currentPhase =
    isActive || sessionComplete
      ? phaseDefs[phaseIdx]?.label || "Inhale"
      : "Idle";
  const displayLabel = currentPhase === "Idle" ? "Ready" : currentPhase;

  // Scale: Inhale → 1.5, Exhale → 1, Hold keeps previous
  let scale = 1;
  if (currentPhase === "Inhale") scale = 1.5;
  else if (currentPhase === "Exhale") scale = 1;
  else if (currentPhase === "Hold") {
    // Hold after Inhale → stay big, Hold after Exhale → stay small
    const prevIdx = (phaseIdx - 1 + phaseDefs.length) % phaseDefs.length;
    scale = phaseDefs[prevIdx]?.label === "Inhale" ? 1.5 : 1;
  }

  const animates = currentPhase === "Inhale" || currentPhase === "Exhale";
  const currentDuration = phaseDefs[phaseIdx]?.duration || 4;

  // Background gradient
  const bgClass = PHASE_BG[currentPhase] || PHASE_BG.Idle;

  // Session remaining
  const sessionRemaining =
    sessionDuration > 0 ? Math.max(0, sessionDuration - sessionElapsed) : null;
  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <>
      {showConfetti && <Confetti />}

      <div
        className={`flex w-full flex-col items-center gap-8 select-none rounded-3xl bg-gradient-to-b ${bgClass} px-4 py-10 transition-colors duration-[2000ms] sm:px-8`}
      >
        {/* Mode Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              className={`rounded-full border px-4 py-1.5 text-sm font-medium shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 ${
                mode === m.key
                  ? "border-slate-800 bg-slate-800 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
              onClick={() => setMode(m.key)}
              disabled={isActive}
              aria-pressed={mode === m.key}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Custom sliders */}
        {mode === "custom" && !isActive && (
          <div className="flex w-full max-w-xs flex-col gap-3 rounded-2xl bg-white/80 p-4 shadow-sm backdrop-blur">
            <label className="flex items-center justify-between text-sm text-slate-700">
              Inhale: <strong>{customInhale}s</strong>
              <input
                type="range"
                min={2}
                max={10}
                value={customInhale}
                onChange={(e) => setCustomInhale(+e.target.value)}
                className="ml-3 w-28 accent-slate-800"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-slate-700">
              Hold: <strong>{customHold}s</strong>
              <input
                type="range"
                min={0}
                max={10}
                value={customHold}
                onChange={(e) => setCustomHold(+e.target.value)}
                className="ml-3 w-28 accent-slate-800"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-slate-700">
              Exhale: <strong>{customExhale}s</strong>
              <input
                type="range"
                min={2}
                max={10}
                value={customExhale}
                onChange={(e) => setCustomExhale(+e.target.value)}
                className="ml-3 w-28 accent-slate-800"
              />
            </label>
          </div>
        )}

        {/* Session duration picker */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Duration:</span>
          {SESSION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                sessionDuration === opt.value
                  ? "bg-slate-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
              onClick={() => setSessionDuration(opt.value)}
              disabled={isActive}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Circle stage */}
        <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
          <div className="absolute inset-0 rounded-full border border-slate-200/60" />
          <div
            className="flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br from-sky-200 to-indigo-300 shadow-[0_0_60px_-10px_rgba(99,102,241,0.4)] sm:h-56 sm:w-56"
            style={{
              transform: `scale(${scale})`,
              transitionProperty: "transform",
              transitionTimingFunction: "linear",
              transitionDuration: animates
                ? `${currentDuration * 1000}ms`
                : "0ms",
            }}
          >
            <div className="flex flex-col items-center text-center">
              <span className="text-xl font-light tracking-widest text-slate-700 sm:text-2xl">
                {displayLabel}
              </span>
              {isActive && (
                <span className="mt-1 text-4xl font-extralight tabular-nums text-slate-800 sm:text-5xl">
                  {timeLeft}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Session timer display */}
        {isActive && sessionRemaining !== null && (
          <p className="text-sm tabular-nums text-slate-500">
            {formatTime(sessionRemaining)} remaining
          </p>
        )}

        {/* Session complete message */}
        {sessionComplete && !isActive && (
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-lg font-semibold text-emerald-700">
              🎉 Well done!
            </p>
            <p className="text-sm text-slate-600">
              You breathed for {formatTime(sessionDuration || sessionElapsed)}.
              Total: {stats.totalMinutes.toFixed(0)} min today.
            </p>
          </div>
        )}

        {/* Controls row */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggle}
            aria-pressed={isActive}
            aria-label={
              isActive ? "Stop breathing exercise" : "Start breathing exercise"
            }
            className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-8 py-3 text-base font-medium text-slate-50 shadow-sm transition-all hover:bg-slate-700 hover:shadow-md active:scale-95 active:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            {isActive ? (
              <>
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                Start
              </>
            )}
          </button>

          {/* Mute toggle */}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute chime" : "Mute chime"}
            className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition-colors hover:bg-slate-100"
          >
            {muted ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Streak badge */}
        {stats.streak > 0 && (
          <div className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            <Trophy className="h-3.5 w-3.5" />
            {stats.streak} day streak 🔥
          </div>
        )}
      </div>
    </>
  );
}
