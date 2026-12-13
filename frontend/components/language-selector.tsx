"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { LANGUAGES, getLanguageOption, type LocaleCode } from "@/lib/i18n/languages";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = getLanguageOption(locale);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function choose(code: LocaleCode) {
    setLocale(code);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.nav.languageLabel}: ${current.nativeName}`}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-brand-green/40 bg-light-surface-container-low text-forest-green hover:border-brand-green hover:bg-green-container/40 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
          compact ? "px-2.5 py-2 text-label-md" : "px-3 py-2 text-label-md"
        )}
      >
        <Globe className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant">
          {t.nav.languageLabel}:
        </span>
        <span className="font-label truncate max-w-[96px]">
          {current.nativeName}
        </span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 text-light-on-surface-variant transition-transform duration-150",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            role="listbox"
            aria-label={t.nav.languageLabel}
            className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto rounded-lg border border-light-outline-variant bg-pure-white shadow-lg p-1.5 z-50"
          >
            {LANGUAGES.map((lang) => {
              const selected = lang.code === locale;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => choose(lang.code)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-left transition-colors duration-state-change cursor-pointer",
                    selected
                      ? "bg-green-container text-on-green-container"
                      : "text-light-on-surface hover:bg-light-surface-container-low"
                  )}
                >
                  <span className="flex flex-col">
                    <span className="font-label text-label-md">
                      {lang.nativeName}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {lang.name}
                      {lang.regionHint ? ` (${lang.regionHint})` : ""}
                    </span>
                  </span>
                  {selected && (
                    <Check
                      className="w-4 h-4 text-brand-green shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
