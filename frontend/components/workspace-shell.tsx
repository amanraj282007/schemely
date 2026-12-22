"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ClipboardCheck,
  Compass,
  MapPin,
  Mic,
  Network,
} from "lucide-react";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/components/i18n-provider";
import type { Stats } from "@/lib/api";
import { FALLBACK_STATS } from "@/lib/catalog-fallback";
import { cn } from "@/lib/utils";

const CATEGORY_CODE_ORDER = [
  { id: "agriculture", code: "A" },
  { id: "disability", code: "B" },
  { id: "education", code: "C" },
  { id: "employment", code: "D" },
  { id: "business", code: "E" },
  { id: "finance", code: "F" },
  { id: "health", code: "G" },
  { id: "housing", code: "H" },
  { id: "senior", code: "I" },
  { id: "women", code: "J" },
];

const INITIAL_COUNTS: Record<string, number> = Object.fromEntries(
  FALLBACK_STATS.categories.map((c) => [c.id, c.count])
);
let cachedLiveCounts: Record<string, number> | null = null;

export function WorkspaceSidebar({ initialStats }: { initialStats?: Stats }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t, locale } = useI18n();
  const nearbyOfficesLabel =
    locale === "hi" ? "नज़दीकी सरकारी कार्यालय" : "Nearby Govt Offices";
  const activeCat = searchParams.get("category") || "";
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    if (initialStats?.categories?.length) {
      return Object.fromEntries(initialStats.categories.map((c) => [c.id, c.count]));
    }
    return cachedLiveCounts || INITIAL_COUNTS;
  });

  useEffect(() => {
    if (initialStats && initialStats.total > FALLBACK_STATS.total) {
      const next = Object.fromEntries(initialStats.categories.map((c) => [c.id, c.count]));
      cachedLiveCounts = next;
      setCounts(next);
      return;
    }
    if (cachedLiveCounts) return;
    let active = true;
    fetch("/service/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.categories) return;
        const next: Record<string, number> = {};
        for (const c of data.categories) {
          next[c.id] = c.count;
        }
        cachedLiveCounts = next;
        setCounts(next);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (pathname === "/") {
    return null;
  }

  const views = [
    {
      href: "/",
      label: t.workspace.exploreHome,
      icon: Compass,
      active: pathname === "/",
      badge: "",
    },
    {
      href: "/map",
      label: t.workspace.visualMap,
      icon: Network,
      active: pathname.startsWith("/map"),
      badge: t.workspace.badgeMap,
    },
    {
      href: "/offices",
      label: nearbyOfficesLabel,
      icon: MapPin,
      active: pathname.startsWith("/offices"),
      badge: "Live",
    },
    {
      href: "/profile",
      label: t.workspace.eligibility5Step,
      icon: ClipboardCheck,
      active: pathname.startsWith("/profile"),
      badge: t.workspace.badgeFree,
    },
    {
      href: "/assistant",
      label: t.nav.voiceAssistant,
      icon: Mic,
      active: pathname.startsWith("/assistant"),
      badge: "AI",
    },
  ];

  return (
    <aside
      aria-label="Workspace sidebar"
      className="hidden lg:flex flex-col justify-between w-64 shrink-0 bg-pure-white border-r border-light-outline-variant sticky top-0 h-screen overflow-y-auto z-30"
    >
      <div className="flex flex-col">
        {/* Sidebar Brand Header */}
        <div className="px-4 py-4 border-b border-light-surface-container flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo size={32} />
            <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container text-forest-green font-semibold">
              v2.0
            </span>
          </div>
          <span className="font-mono text-[10px] tracking-wider text-light-on-surface-variant uppercase">
            {t.workspace.brandTagline}
          </span>
        </div>

        {/* Platform Views */}
        <div className="p-3 flex flex-col gap-1 border-b border-light-surface-container">
          <span className="px-2 pb-1 font-mono text-[10px] tracking-wider text-light-on-surface-variant uppercase">
            {t.workspace.platformViews}
          </span>
          {views.map((view) => {
            const Icon = view.icon;
            return (
              <Link
                key={view.href}
                href={view.href}
                className={cn(
                  "relative px-3 py-2 rounded-lg flex items-center justify-between gap-2 font-label text-label-md transition-colors",
                  view.active
                    ? "text-pure-white"
                    : "text-forest-green hover:bg-light-surface-container-low"
                )}
              >
                {view.active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="absolute inset-0 rounded-lg bg-forest-green"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      "w-4 h-4 shrink-0",
                      view.active ? "text-saffron" : "text-brand-green"
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{view.label}</span>
                </span>
                {view.badge && (
                  <span
                    className={cn(
                      "relative z-10 font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold",
                      view.active
                        ? "bg-saffron text-light-on-tertiary"
                        : view.badge === "AI"
                          ? "bg-saffron-container text-on-saffron-container"
                          : "bg-green-container text-on-green-container"
                    )}
                  >
                    {view.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* 10 Primary Welfare Categories */}
        <div className="p-3 flex flex-col gap-0.5">
          <span className="px-2 pb-1.5 font-mono text-[10px] tracking-wider text-light-on-surface-variant uppercase">
            {t.workspace.categoriesHeading}
          </span>
          {CATEGORY_CODE_ORDER.map((cat) => {
            const isSelected =
              pathname.startsWith("/schemes") && activeCat === cat.id;
            const catCount = counts[cat.id] ?? 0;
            return (
              <Link
                key={cat.id}
                href={`/schemes?category=${cat.id}`}
                className={cn(
                  "px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 text-body-sm transition-colors",
                  isSelected
                    ? "bg-green-container text-on-green-container font-semibold"
                    : "text-light-on-surface hover:bg-light-surface-container-low hover:text-forest-green"
                )}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "w-5 h-5 rounded font-mono text-[11px] flex items-center justify-center shrink-0 font-semibold",
                      isSelected
                        ? "bg-forest-green text-pure-white"
                        : "bg-light-surface-container text-brand-green"
                    )}
                  >
                    {cat.code}
                  </span>
                  <span className="truncate">
                    {t.categories[cat.id] || cat.id}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0 tabular-nums">
                  {catCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Trust & Privacy Links */}
      <div className="p-3 border-t border-light-surface-container bg-light-surface-container-low/60 flex items-center justify-between gap-2 font-mono text-[11px] text-light-on-surface-variant">
        <Link href="/about" className="hover:text-forest-green transition-colors">
          {t.footer.aboutLink}
        </Link>
        <Link href="/privacy" className="hover:text-forest-green transition-colors">
          {t.footer.privacyLink}
        </Link>
      </div>
    </aside>
  );
}
