"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, Menu, Mic, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageSelector } from "@/components/language-selector";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isExplorer = pathname.startsWith("/schemes");
  const isAssistant = pathname.startsWith("/assistant");

  return (
    <>
      <a className="skip-link" href="#main">
        {t.nav.skipToContent}
      </a>

      {/* Transparency Notice Strip */}
      <div className="bg-saffron-container text-on-saffron-container border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-sm flex items-center justify-center gap-gutter-sm text-center">
          <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-sm">{t.banner.notice}</p>
        </div>
      </div>

      {/* Navigation Bar */}
      <header className="sticky top-0 z-30 bg-pure-white/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-20 flex items-center justify-between gap-gutter-md">
          <BrandLogo size={36} />

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-gutter-lg"
          >
            <Link
              href="/#categories"
              className="font-label text-label-lg text-light-on-surface hover:text-brand-green transition-colors duration-state-change"
            >
              {t.nav.categories}
            </Link>
            <Link
              href="/#how-it-works"
              className="font-label text-label-lg text-light-on-surface hover:text-brand-green transition-colors duration-state-change"
            >
              {t.nav.howItWorks}
            </Link>
            <Link
              href="/schemes"
              className={cn(
                "font-label text-label-lg transition-colors duration-state-change",
                isExplorer
                  ? "text-brand-green"
                  : "text-light-on-surface hover:text-brand-green"
              )}
            >
              {t.nav.exploreSchemes}
            </Link>
            <Link
              href="/assistant"
              className={cn(
                "inline-flex items-center gap-1.5 font-label text-label-lg transition-colors duration-state-change",
                isAssistant
                  ? "text-brand-green"
                  : "text-light-on-surface hover:text-brand-green"
              )}
            >
              <Mic className="w-4 h-4 text-brand-green" aria-hidden="true" />
              <span>{t.nav.voiceAssistant}</span>
            </Link>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <LanguageSelector compact />

            <Link
              href="/profile"
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
            >
              {t.nav.findSchemes}
            </Link>

            <button
              id="mobile-menu-toggle"
              type="button"
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-pure-white text-forest-green border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              {menuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden overflow-hidden border-t border-light-outline-variant bg-pure-white px-gutter-md py-gutter-md"
            >
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-gutter-md"
              >
                <Link
                  href="/#categories"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-label-lg text-light-on-surface hover:text-brand-green py-gutter-xs"
                >
                  {t.nav.categories}
                </Link>
                <Link
                  href="/#how-it-works"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-label-lg text-light-on-surface hover:text-brand-green py-gutter-xs"
                >
                  {t.nav.howItWorks}
                </Link>
                <Link
                  href="/schemes"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "font-label text-label-lg py-gutter-xs",
                    isExplorer
                      ? "text-brand-green"
                      : "text-light-on-surface hover:text-brand-green"
                  )}
                >
                  {t.nav.exploreSchemes}
                </Link>
                <Link
                  href="/assistant"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "inline-flex items-center gap-2 font-label text-label-lg py-gutter-xs",
                    isAssistant
                      ? "text-brand-green"
                      : "text-light-on-surface hover:text-brand-green"
                  )}
                >
                  <Mic className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  <span>{t.nav.voiceAssistant}</span>
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-brand-green transition-colors duration-state-change"
                >
                  {t.nav.findSchemes}
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
