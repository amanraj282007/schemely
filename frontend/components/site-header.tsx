"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MapPin, Menu, Mic, Network, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageSelector } from "@/components/language-selector";
import { ThemeToggle, TextScaleToggle } from "@/components/theme-provider";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale } = useI18n();
  const nearbyOfficesLabel =
    locale === "hi" ? "नज़दीकी सरकारी कार्यालय" : "Nearby Govt Offices";
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const isDetail = pathname.startsWith("/schemes/") && pathname !== "/schemes/";
  const isExplorer = pathname === "/schemes" || pathname.startsWith("/schemes?");
  const isAssistant = pathname.startsWith("/assistant");
  const isMap = pathname.startsWith("/map");
  const isOffices = pathname.startsWith("/offices");

  const breadcrumb = isOffices
    ? nearbyOfficesLabel
    : isMap
      ? t.workspace.visualMap
    : isDetail
      ? t.explorer.schemeDetails
      : isExplorer
        ? t.nav.exploreSchemes
        : isAssistant
          ? t.nav.voiceAssistant
          : pathname.startsWith("/profile")
            ? t.workspace.eligibility5Step
            : pathname.startsWith("/about")
              ? t.footer.aboutLink
              : pathname.startsWith("/privacy")
                ? t.footer.privacyLink
                : t.workspace.homeCrumb;

  function handleQuickSearch(e: FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim();
    router.push(q ? `/schemes?q=${encodeURIComponent(q)}` : "/schemes");
  }

  return (
    <>
      <a className="skip-link" href="#main">
        {t.nav.skipToContent}
      </a>

      {/* Non-Official Indicative Disclaimer Bar */}
      <div
        role="note"
        className="bg-forest-green text-pure-white dark:bg-[#050E0A] border-b border-saffron/30 px-gutter-md py-1.5 text-center font-body text-xs"
      >
        {t.banner.notice}
      </div>

      {/* Top Frosted Glass Navbar */}
      <header className="sticky top-0 z-30 bg-pure-white/85 dark:bg-[#0B1C14]/85 backdrop-blur-xl border-b border-light-outline-variant transition-colors">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 md:h-[70px] flex items-center justify-between gap-gutter-md">
          {/* Brand Logo (always on Home/mobile) + Desktop Subpage Breadcrumb */}
          <div className="flex items-center gap-4 min-w-0">
            <div className={isHome ? "block" : "lg:hidden"}>
              <BrandLogo size={32} />
            </div>
            {!isHome && (
              <div className="hidden lg:flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant truncate">
                <span className="text-forest-green font-semibold">{t.workspace.platformCrumb}</span>
                <span>/</span>
                <span className="text-brand-green truncate">{breadcrumb}</span>
              </div>
            )}
          </div>

          {/* Center Quick Search Bar (Desktop/Tablet) */}
          <form
            onSubmit={handleQuickSearch}
            className="hidden md:flex items-center gap-2 flex-1 max-w-md bg-light-surface-container-low rounded-lg border border-light-outline-variant px-3 py-1.5 focus-within:border-brand-green focus-within:ring-2 focus-within:ring-brand-green/20 transition-all"
          >
            <Search className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t.workspace.searchPlaceholder}
              aria-label={t.explorer.searchLabel}
              className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
            />
          </form>

          {/* Right Quick Actions & Mobile Toggle */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <Link
              href="/schemes"
              className={cn(
                "hidden xl:inline-flex items-center px-3 py-1.5 rounded-md font-label text-label-md transition-colors",
                isExplorer
                  ? "bg-green-container text-on-green-container"
                  : "text-forest-green hover:bg-light-surface-container-low"
              )}
            >
              {t.nav.exploreSchemes}
            </Link>

            {isHome && (
              <Link
                href="/map"
                className={cn(
                  "hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-label text-label-md transition-colors",
                  isMap
                    ? "bg-green-container text-on-green-container"
                    : "text-forest-green hover:bg-light-surface-container-low"
                )}
              >
                <Network className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                <span>{t.workspace.visualMap}</span>
              </Link>
            )}

            <TextScaleToggle />

            <ThemeToggle />

            <LanguageSelector />

            <Link
              href="/assistant"
              aria-label={t.nav.voiceAssistant}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border font-label text-label-md transition-colors",
                isAssistant
                  ? "bg-saffron border-saffron text-light-on-tertiary dark:bg-[#EAB308]/25 dark:border-[#FCD34D]/60 dark:text-[#FEF08A]"
                  : "bg-saffron-container/60 border-saffron/40 text-on-saffron-container hover:bg-saffron-container"
              )}
            >
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">{t.workspace.voiceAiShort}</span>
            </Link>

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
                className="flex flex-col gap-gutter-sm"
              >
                <Link
                  href="/#categories"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-label-lg text-light-on-surface hover:text-brand-green py-gutter-xs"
                >
                  {t.nav.categories}
                </Link>
                <Link
                  href="/map"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "inline-flex items-center gap-2 font-label text-label-lg py-gutter-xs",
                    isMap ? "text-brand-green" : "text-light-on-surface hover:text-brand-green"
                  )}
                >
                  <Network className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  <span>{t.workspace.visualMap}</span>
                </Link>
                <Link
                  href="/offices"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "inline-flex items-center gap-2 font-label text-label-lg py-gutter-xs",
                    isOffices ? "text-brand-green" : "text-light-on-surface hover:text-brand-green"
                  )}
                >
                  <MapPin className="w-4 h-4 text-brand-green" aria-hidden="true" />
                  <span>{nearbyOfficesLabel}</span>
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
