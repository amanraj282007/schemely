import { en } from "@/lib/i18n/dictionaries/en";
import { hi } from "@/lib/i18n/dictionaries/hi";
import { te } from "@/lib/i18n/dictionaries/te";
import { kn } from "@/lib/i18n/dictionaries/kn";
import { mr } from "@/lib/i18n/dictionaries/mr";
import { ta } from "@/lib/i18n/dictionaries/ta";
import { bn } from "@/lib/i18n/dictionaries/bn";
import { ml } from "@/lib/i18n/dictionaries/ml";
import { gu } from "@/lib/i18n/dictionaries/gu";
import { pa } from "@/lib/i18n/dictionaries/pa";
import { orDict } from "@/lib/i18n/dictionaries/or";
import type { LocaleCode } from "@/lib/i18n/languages";
import type { TranslationDictionary } from "@/lib/i18n/types";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeWithFallback<T extends object>(base: T, override?: unknown): T {
  if (!isPlainObject(override)) return base;
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, val] of Object.entries(override)) {
    const existing = result[key];
    if (isPlainObject(existing) && isPlainObject(val)) {
      result[key] = mergeWithFallback(existing, val);
    } else if (val !== undefined) {
      result[key] = val;
    }
  }
  return result as T;
}

const RAW_DICTIONARIES: Record<LocaleCode, unknown> = {
  en,
  hi,
  te,
  kn,
  mr,
  ta,
  bn,
  ml,
  gu,
  pa,
  or: orDict,
};

const CACHE: Partial<Record<LocaleCode, TranslationDictionary>> = {};

export function getDictionary(locale: LocaleCode): TranslationDictionary {
  if (!CACHE[locale]) {
    CACHE[locale] = mergeWithFallback(en, RAW_DICTIONARIES[locale]);
  }
  return CACHE[locale]!;
}
