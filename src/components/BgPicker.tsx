"use client";

import { useBgTheme } from "./BackgroundProvider";

const OPTIONS = [
  { key: "cream" as const, label: "Warm Cream", color: "#FDFBF7" },
  { key: "slate" as const, label: "Soft Slate", color: "#F8FAFC" },
  { key: "sage" as const, label: "Hint of Sage", color: "#F4F7F4" },
  { key: "dark" as const, label: "Midnight Dark", color: "#1C1C1E" },
];

export default function BgPicker() {
  const { theme, setTheme } = useBgTheme();

  return (
    <div className="flex items-center gap-3">
      {OPTIONS.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => setTheme(opt.key)}
          aria-label={opt.label}
          title={opt.label}
          className={`h-6 w-6 rounded-full border-2 transition-all ${
            theme === opt.key
              ? "border-slate-400 scale-110 shadow-sm"
              : "border-slate-300/60 hover:border-slate-400"
          }`}
          style={{ backgroundColor: opt.color }}
        />
      ))}
    </div>
  );
}
