"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ClipboardCheck,
  Compass,
  Mic,
  Network,
} from "lucide-react";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

const SIDEBAR_CATEGORIES = [
  { id: "agriculture", code: "A", count: 9 },
  { id: "disability", code: "B", count: 4 },
  { id: "education", code: "C", count: 11 },
  { id: "employment", code: "D", count: 5 },
  { id: "business", code: "E", count: 6 },
  { id: "finance", code: "F", count: 4 },
  { id: "health", code: "G", count: 5 },
  { id: "housing", code: "H", count: 3 },
  { id: "senior", code: "I", count: 4 },
  { id: "women", code: "J", count: 9 },
];

const VISITED_KEY = "schemely_explored_sectors";

export function WorkspaceSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const activeCat = searchParams.get("category") || "";
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VISITED_KEY);
      const parsed: string[] = saved ? JSON.parse(saved) : [];
      if (activeCat && !parsed.includes(activeCat)) {
        const next = [...parsed, activeCat];
        window.localStorage.setItem(VISITED_KEY, JSON.stringify(next));
        setVisited(next);
      } else {
        setVisited(parsed);
      }
    } catch {
      // Ignore storage failures
    }
  }, [activeCat]);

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

  const exploredCount = visited.length;
  const pct = Math.min(100, Math.round((exploredCount / 10) * 100));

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
          {SIDEBAR_CATEGORIES.map((cat) => {
            const isSelected =
              pathname.startsWith("/schemes") && activeCat === cat.id;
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
                <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                  {cat.count}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Explored Progress */}
      <div className="p-3 border-t border-light-surface-container bg-light-surface-container-low/60 flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant">
          <span>{t.workspace.sectorsExplored}</span>
          <span className="text-forest-green font-semibold tabular-nums">
            {exploredCount} / 10
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.4 }}
            className="h-full rounded-full bg-brand-green"
          />
        </div>
      </div>
    </aside>
  );
}
