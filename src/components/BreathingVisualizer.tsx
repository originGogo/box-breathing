"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, Square, Volume2, VolumeX, Trophy, Check } from "lucide-react";
import { useBgTheme } from "./BackgroundProvider";

// ─── Types ───────────────────────────────────────────────────────────────────
type SessionDuration = 0 | 60 | 180 | 300; // 0 = infinite

interface PhaseDef {
  label: string;
  duration: number;
}

interface BreathingPattern {
  id: string;
  name: string;
  phases: [number, number, number, number];
  description: string;
  benefits: string[];
}

// ─── Constants ───────────────────────────────────────────────────────────────
const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: "box",
    name: "Box Breathing",
    phases: [4, 4, 4, 4],
    description:
      "A tactical breathing technique used by Navy SEALs to maintain calm and regain control under pressure.",
    benefits: [
      "Rapidly lowers cortisol",
      "Resets the nervous system",
      "Enhances focus and concentration",
    ],
  },
  {
    id: "478",
    name: "4-7-8 Sleep Method",
    phases: [4, 7, 8, 0],
    description:
      "A natural tranquilizer popularized by Dr. Andrew Weil, designed to promote deep relaxation and combat insomnia.",
    benefits: [
      "Promotes rapid sleep",
      "Relieves bedtime anxiety",
      "Relaxes muscle tension",
    ],
  },
  {
    id: "coherent",
    name: "5.5 Coherent Breathing",
    phases: [5.5, 0, 5.5, 0],
    description:
      "A balanced technique that optimizes your Heart Rate Variability (HRV) by achieving resonance harmony.",
    benefits: [
      "Ideal for background office use",
      "Promotes emotional stability",
      "Requires minimal mental effort",
    ],
  },
  {
    id: "custom",
    name: "Custom",
    phases: [4, 4, 4, 0],
    description:
      "A personalized breathing rhythm tailored to exactly what your body and mind need in this moment.",
    benefits: [
      "Fully customizable",
      "Gradually builds lung capacity",
      "Flexible pacing control",
    ],
  },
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

const PHASE_BG_DARK: Record<string, string> = {
  Idle: "from-slate-800 to-slate-900",
  Inhale: "from-sky-950 to-slate-900",
  Hold: "from-indigo-950 to-slate-900",
  Exhale: "from-slate-900 to-stone-900",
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

// ─── Chime & Rhythm (Web Audio API) ──────────────────────────────────────────
function playChime(audioCtx: AudioContext) {
  // Richer chord chime for transitions (A Major chord)
  const frequencies = [440, 554.37, 659.25];
  frequencies.forEach((freq) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.setTargetAtTime(0.001, audioCtx.currentTime + 0.1, 0.4);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 2);
  });
}

function playTick(audioCtx: AudioContext) {
  // Soft, percussive tick for the second rhythm
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(300, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
  gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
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
  const [activePatternId, setActivePatternId] = useState<string>("box");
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
  const { theme } = useBgTheme();
  const isDark = theme === "dark";

  // Load stats on mount
  useEffect(() => {
    setStats(loadStats());
  }, []);

  // Phase definitions per mode
  const phaseDefs: PhaseDef[] = useMemo(() => {
    const pattern =
      BREATHING_PATTERNS.find((p) => p.id === activePatternId) ||
      BREATHING_PATTERNS[0];
    let rawPhases = pattern.phases;
    if (activePatternId === "custom") {
      rawPhases = [customInhale, customHold, customExhale, 0];
    }
    const labels = ["Inhale", "Hold", "Exhale", "Hold"];
    return rawPhases
      .map((dur, i) => ({ label: labels[i], duration: dur }))
      .filter((p) => p.duration > 0);
  }, [activePatternId, customInhale, customHold, customExhale]);

  // Reset on mode change
  useEffect(() => {
    setIsActive(false);
    setPhaseIdx(0);
    setTimeLeft(phaseDefs[0].duration);
    setSessionElapsed(0);
    setSessionComplete(false);
  }, [activePatternId, phaseDefs]);

  // Play chime on phase transitions
  const playTransitionChime = useCallback(() => {
    if (muted) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    playChime(audioCtxRef.current);
  }, [muted]);

  // Play tick for rhythm
  const playRhythmTick = useCallback(() => {
    if (muted) return;
    if (!audioCtxRef.current) return;
    playTick(audioCtxRef.current);
  }, [muted]);

  // Core timer (Precision mode)
  useEffect(() => {
    if (!isActive) return;

    let startTime = Date.now();
    let currentPhaseLocal = 0;

    // Rhythm tick every 1 second
    const tickId = setInterval(() => {
      playRhythmTick();
      setSessionElapsed((e) => e + 1);
    }, 1000);

    const checkIntervalId = setInterval(() => {
      const now = Date.now();
      const duration = phaseDefs[currentPhaseLocal].duration;
      const elapsedInPhase = (now - startTime) / 1000;

      if (elapsedInPhase >= duration) {
        currentPhaseLocal = (currentPhaseLocal + 1) % phaseDefs.length;
        // Carry over remainder to prevent drift over time
        startTime = now - (elapsedInPhase - duration) * 1000;

        setPhaseIdx(currentPhaseLocal);
        setTimeLeft(phaseDefs[currentPhaseLocal].duration);
      } else {
        setTimeLeft(duration - elapsedInPhase);
      }
    }, 50); // Fast interval for smooth fractional display

    return () => {
      clearInterval(tickId);
      clearInterval(checkIntervalId);
    };
  }, [isActive, phaseDefs, playRhythmTick]);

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

  // Background gradient (light or dark variant)
  const bgClass = isDark
    ? PHASE_BG_DARK[currentPhase] || PHASE_BG_DARK.Idle
    : PHASE_BG[currentPhase] || PHASE_BG.Idle;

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
        {/* Pattern Tabs */}
        <div className="flex w-full overflow-x-auto border-b border-slate-200/50 dark:border-slate-700/50 pb-[1px] no-scrollbar">
          <div className="mx-auto flex min-w-max gap-4 sm:gap-6">
            {BREATHING_PATTERNS.map((p) => {
              const isActiveTab = activePatternId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`relative px-2 py-3 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 ${
                    isActiveTab
                      ? "font-bold text-slate-900 dark:text-slate-100"
                      : "font-medium text-slate-500 dark:text-slate-400 opacity-70 hover:text-slate-700 dark:hover:text-slate-200 hover:opacity-100"
                  }`}
                  onClick={() => setActivePatternId(p.id)}
                  disabled={isActive}
                  aria-pressed={isActiveTab}
                >
                  {p.name}
                  {isActiveTab && (
                    <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-t-full bg-slate-800 dark:bg-slate-300" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom sliders */}
        {activePatternId === "custom" && !isActive && (
          <div className="flex w-full max-w-xs flex-col gap-3 rounded-2xl bg-white/80 dark:bg-slate-700/60 p-4 shadow-sm backdrop-blur">
            <label className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-200">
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
            <label className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-200">
              Hold: <strong>{customHold}s</strong>
              <input
                type="range"
                min={0}
                max={10}
                value={customHold}
                onChange={(e) => setCustomHold(+e.target.value)}
                className="ml-3 w-28 accent-slate-800 dark:accent-slate-300"
              />
            </label>
            <label className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-200">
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
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Duration:
          </span>
          {SESSION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                sessionDuration === opt.value
                  ? "bg-slate-700 text-white dark:bg-slate-300 dark:text-slate-900"
                  : "bg-white dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600"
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
          <div className="absolute inset-0 rounded-full border border-slate-200/60 dark:border-slate-600/40" />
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
              <span className="text-xl font-light tracking-widest text-slate-700 dark:text-slate-200 sm:text-2xl">
                {displayLabel}
              </span>
              {isActive && (
                <span className="mt-1 text-4xl font-extralight tabular-nums text-slate-800 dark:text-slate-100 sm:text-5xl">
                  {timeLeft.toFixed(1)}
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
            className="rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-slate-600 dark:text-slate-300 shadow-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-600"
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

        {/* Selected Pattern Info Card */}
        <div className="mt-2 w-full max-w-md rounded-2xl bg-white/60 dark:bg-slate-700/40 p-6 shadow-sm backdrop-blur transition-all duration-500">
          <h3 className="mb-3 text-lg font-bold text-slate-800 dark:text-slate-100">
            {BREATHING_PATTERNS.find((p) => p.id === activePatternId)?.name}
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {
              BREATHING_PATTERNS.find((p) => p.id === activePatternId)
                ?.description
            }
          </p>
          <ul className="space-y-3">
            {BREATHING_PATTERNS.find(
              (p) => p.id === activePatternId,
            )?.benefits.map((b, i) => (
              <li
                key={i}
                className="flex items-start text-sm text-slate-700 dark:text-slate-300"
              >
                <Check className="mt-0.5 mr-3 h-4 w-4 shrink-0 text-emerald-500" />
                <span className="leading-tight">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
