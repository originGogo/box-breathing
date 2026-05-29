"use client";

import { createContext, useContext, useEffect, useState } from "react";

type BgTheme = "cream" | "slate" | "sage" | "dark";

interface BgContextValue {
  theme: BgTheme;
  setTheme: (t: BgTheme) => void;
}

export const BgContext = createContext<BgContextValue>({
  theme: "cream",
  setTheme: () => {},
});

export function useBgTheme() {
  return useContext(BgContext);
}

const STORAGE_KEY = "breathe_bg_theme";

const BG_CLASSES: Record<BgTheme, string> = {
  cream: "bg-[#FDFBF7]",
  slate: "bg-slate-50",
  sage: "bg-[#F4F7F4]",
  dark: "bg-[#1C1C1E]",
};

const TEXT_CLASSES: Record<BgTheme, string> = {
  cream: "text-slate-800",
  slate: "text-slate-800",
  sage: "text-slate-800",
  dark: "text-slate-200",
};

export function BackgroundProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<BgTheme>("cream");

  // Restore persisted preference after hydration
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as BgTheme | null;
    if (saved && saved in BG_CLASSES) setThemeState(saved);
  }, []);

  const setTheme = (t: BgTheme) => {
    setThemeState(t);
    localStorage.setItem(STORAGE_KEY, t);
  };

  return (
    <BgContext.Provider value={{ theme, setTheme }}>
      <div
        className={`min-h-screen transition-colors duration-700 ${BG_CLASSES[theme]} ${TEXT_CLASSES[theme]} ${theme === "dark" ? "dark" : ""}`}
      >
        {children}
      </div>
    </BgContext.Provider>
  );
}
