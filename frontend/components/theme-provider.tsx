"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type ThemeMode = "light" | "dark";
export type TextScale = "md" | "lg";

const STORAGE_KEY = "schemely_theme";
const TEXT_SCALE_KEY = "schemely_text_scale";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  textScale: TextScale;
  toggleTextScale: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
  textScale: "md",
  toggleTextScale: () => {},
});

function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.style.colorScheme = mode;
}

function applyTextScale(scale: TextScale) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (scale === "lg") {
    root.classList.add("text-scale-lg");
  } else {
    root.classList.remove("text-scale-lg");
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [textScale, setTextScaleState] = useState<TextScale>("md");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setThemeState(saved);
        applyTheme(saved);
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        setThemeState("dark");
        applyTheme("dark");
      }
      const savedScale = window.localStorage.getItem(TEXT_SCALE_KEY);
      if (savedScale === "lg" || savedScale === "md") {
        setTextScaleState(savedScale);
        applyTextScale(savedScale);
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  const toggleTextScale = useCallback(() => {
    setTextScaleState((prev) => {
      const next: TextScale = prev === "lg" ? "md" : "lg";
      applyTextScale(next);
      try {
        window.localStorage.setItem(TEXT_SCALE_KEY, next);
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, textScale, toggleTextScale }),
    [theme, setTheme, toggleTheme, textScale, toggleTextScale]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      id="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cn(
        "inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-pure-white text-forest-green hover:border-brand-green hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
        className
      )}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-saffron" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-forest-green" aria-hidden="true" />
      )}
    </button>
  );
}

export function TextScaleToggle({ className }: { className?: string }) {
  const { textScale, toggleTextScale } = useTheme();
  const isLarge = textScale === "lg";

  return (
    <button
      id="text-scale-toggle"
      type="button"
      onClick={toggleTextScale}
      aria-label={isLarge ? "Use standard text size" : "Increase text size"}
      aria-pressed={isLarge}
      title={isLarge ? "Standard text" : "Larger text"}
      className={cn(
        "inline-flex items-center justify-center px-2 h-9 rounded-lg border font-mono text-xs font-bold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
        isLarge
          ? "border-brand-green bg-green-container text-on-green-container"
          : "border-light-outline-variant bg-pure-white text-forest-green hover:border-brand-green hover:bg-light-surface-container-low",
        className
      )}
    >
      A+
    </button>
  );
}
