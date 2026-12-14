import type { TranslationDictionary } from "@/lib/i18n/types";
import type { LocaleCode } from "@/lib/i18n/languages";
import { localizeState } from "@/lib/i18n/schemes-hi";

const VALUE_TOKEN_MAP: Record<string, string> = {
  yes: "yes",
  no: "no",
  female: "female",
  male: "male",
  "non-binary": "non_binary",
  non_binary: "non_binary",
  other: "other",
  rural: "rural",
  urban: "urban",
  farmer: "farmer",
  student: "student",
  business: "business",
  worker: "worker",
  homemaker: "homemaker",
  retired: "retired",
  employed: "employed",
  "self-employed": "self_employed",
  self_employed: "self_employed",
  unemployed: "unemployed",
  "not seeking work": "not_seeking",
  not_seeking: "not_seeking",
  "no formal schooling": "none",
  none: "none",
  primary: "primary",
  secondary: "secondary",
  "higher secondary": "higher_secondary",
  higher_secondary: "higher_secondary",
  diploma: "diploma",
  undergraduate: "undergraduate",
  postgraduate: "postgraduate",
  general: "general",
  sc: "sc",
  st: "st",
  obc: "obc",
  ews: "ews",
  single: "single",
  married: "married",
  separated: "separated",
  widowed: "widowed",
};

function translateOptionSegment(
  raw: string,
  options: Record<string, string>
): string {
  return raw
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      const mappedKey = VALUE_TOKEN_MAP[trimmed.toLowerCase()];
      if (mappedKey && options[mappedKey]) return options[mappedKey];
      if (options[trimmed]) return options[trimmed];
      return trimmed;
    })
    .join(", ");
}

export function formatRuleValue(
  field: string,
  value: string | number | boolean | string[],
  optionsMap: Record<string, string>
) {
  if (Array.isArray(value)) {
    return value
      .map((item) => optionsMap[item] || item.replaceAll("_", " "))
      .join(", ");
  }
  if (typeof value === "boolean") {
    return value ? optionsMap.yes || "Yes" : optionsMap.no || "No";
  }
  if (field === "income" && typeof value === "number") {
    return `INR ${value.toLocaleString("en-IN")}`;
  }
  if (field === "landholding" && typeof value === "number") {
    return `${value} ha`;
  }
  if (field === "age" && typeof value === "number") {
    return `${value}`;
  }
  const strVal = String(value);
  return optionsMap[strVal] || strVal.replaceAll("_", " ");
}

export function getOperatorPhrase(
  operator: string,
  resultsCopy: TranslationDictionary["results"]
): string {
  if (operator === "gte") return resultsCopy.compGte;
  if (operator === "lte") return resultsCopy.compLte;
  if (operator === "in") return resultsCopy.compIn;
  return resultsCopy.compEq;
}

export function localizeCheckExplanation(
  check: { field: string; outcome: "pass" | "fail" | "missing"; explanation: string },
  t: TranslationDictionary,
  locale: LocaleCode
): string {
  if (locale === "en") return check.explanation;
  if (check.explanation === "No demo criteria are available.") {
    return t.detail.noRules;
  }

  const pattern =
    /^(.*?)\s+(must be at least|must be at most|must be one of|must be)\s+(.+?)\.\s+(This information was not provided\.|Your answer:\s*(.+?)\.)$/;
  const match = check.explanation.match(pattern);
  if (!match) return check.explanation;

  const [, , compPhrase, rawExpected, tail, rawActual] = match;
  const fieldLabel =
    t.questionnaire.questions[check.field] ||
    check.field.replaceAll("_", " ");
  const compKey =
    compPhrase === "must be at least"
      ? t.results.compGte
      : compPhrase === "must be at most"
        ? t.results.compLte
        : compPhrase === "must be one of"
          ? t.results.compIn
          : t.results.compEq;
  const expectedText =
    check.field === "state" && locale === "hi"
      ? localizeState(rawExpected.trim(), locale) || rawExpected
      : translateOptionSegment(rawExpected, t.questionnaire.options);

  if (tail.startsWith("This information") || !rawActual) {
    return `${fieldLabel} ${compKey} ${expectedText}. ${t.results.notProvidedHint}`;
  }

  const actualText =
    check.field === "state" && locale === "hi"
      ? localizeState(rawActual.trim(), locale) || rawActual
      : translateOptionSegment(rawActual, t.questionnaire.options);
  return `${fieldLabel} ${compKey} ${expectedText}. ${t.results.yourAnswer} ${actualText}.`;
}

export function summarizeChecks(
  checks: { outcome: "pass" | "fail" | "missing" }[],
  resultsCopy: TranslationDictionary["results"]
): string {
  const passed = checks.filter((c) => c.outcome === "pass").length;
  const failed = checks.filter((c) => c.outcome === "fail").length;
  const missing = checks.filter((c) => c.outcome === "missing").length;

  if (failed > 0) return `${failed} ${resultsCopy.unmetShort}`;
  if (missing > 0) return `${missing} ${resultsCopy.missingShort}`;
  return `${passed}/${checks.length} ${resultsCopy.metShort}`;
}
