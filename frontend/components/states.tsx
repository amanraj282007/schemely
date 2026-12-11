"use client";

import Link from "next/link";
import { CloudOff, RotateCcw, SearchX } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export function LoadingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"
      aria-busy="true"
      aria-label="Loading scheme cards"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-md bg-light-surface-container-highest animate-pulse" />
            <div className="w-28 h-6 rounded-full bg-light-surface-container-highest animate-pulse" />
          </div>
          <div className="w-24 h-4 rounded-sm bg-light-surface-container-highest animate-pulse" />
          <div className="w-3/4 h-6 rounded-sm bg-light-surface-container-highest animate-pulse" />
          <div className="flex flex-col gap-gutter-xs">
            <div className="w-full h-4 rounded-sm bg-light-surface-container-highest animate-pulse" />
            <div className="w-5/6 h-4 rounded-sm bg-light-surface-container-highest animate-pulse" />
          </div>
          <div className="pt-gutter-sm border-t border-light-surface-container flex items-center justify-between">
            <div className="w-32 h-5 rounded-sm bg-light-surface-container-highest animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onReset,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onReset?: () => void;
}) {
  const { t } = useI18n();
  const label = actionLabel || t.explorer.resetFilters;

  return (
    <div
      role="status"
      className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md shadow-sm"
    >
      <div className="w-12 h-12 rounded-full bg-saffron-container text-on-saffron-container flex items-center justify-center">
        <SearchX className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="font-title text-title-lg text-forest-green">{title}</h2>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
          {description}
        </p>
      </div>
      {actionHref && (
        <Button asChild variant="secondary">
          <Link href={actionHref}>
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        </Button>
      )}
      {onReset && (
        <Button type="button" variant="secondary" onClick={onReset}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </Button>
      )}
    </div>
  );
}

export function ServiceErrorState({
  title,
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm max-w-xl mx-auto"
    >
      <div className="bg-light-error-container/30 rounded-lg border border-light-error/30 p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
        <div className="w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
          <CloudOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-title text-title-lg text-forest-green">
            {title || t.states.errorTitle}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
            {description || t.states.errorDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          {onRetry && (
            <Button type="button" onClick={onRetry}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.states.tryAgain}</span>
            </Button>
          )}
          <Button asChild variant="secondary">
            <Link href="/">{t.states.backHome}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function NotFoundState({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { t } = useI18n();
  return (
    <div className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm max-w-xl mx-auto">
      <div className="bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
        <span className="font-mono text-headline-md text-brand-green tabular-nums">
          404
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-title text-title-lg text-forest-green">
            {title || t.states.notFoundTitle}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
            {description || t.states.notFoundDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          <Button asChild>
            <Link href="/schemes">{t.states.browseAll}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">{t.states.backHome}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
