import type { Results } from "@/lib/api";
import type { Answers } from "@/lib/questions";

const ANSWERS_KEY = "schemely_session_answers_v1";
const RESULTS_KEY = "schemely_session_results_v1";

export function loadSessionAnswers(): Answers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Answers)
      : {};
  } catch {
    return {};
  }
}

export function saveSessionAnswers(answers: Answers) {
  if (typeof window === "undefined") return;
  try {
    const cleaned = Object.fromEntries(
      Object.entries(answers).filter(([, val]) => typeof val === "string" && val.trim() !== "")
    );
    window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore restricted storage errors
  }
}

export function profileToAnswers(profile: Record<string, unknown>): Answers {
  const out: Answers = {};
  for (const [key, val] of Object.entries(profile)) {
    if (val === null || val === undefined) continue;
    if (typeof val === "boolean") {
      out[key] = val ? "yes" : "no";
    } else {
      out[key] = String(val);
    }
  }
  return out;
}

export function mergeAssistantProfileIntoSession(profile: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const existing = loadSessionAnswers();
  const converted = profileToAnswers(profile);
  saveSessionAnswers({ ...existing, ...converted });
}

export function loadSessionResults(): Results | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(RESULTS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && Array.isArray(parsed.items)
      ? (parsed as Results)
      : null;
  } catch {
    return null;
  }
}

export function saveSessionResults(results: Results | null) {
  if (typeof window === "undefined") return;
  try {
    if (results) {
      window.sessionStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    } else {
      window.sessionStorage.removeItem(RESULTS_KEY);
    }
  } catch {
    // Ignore restricted storage errors
  }
}

export function clearSessionProfileState() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(ANSWERS_KEY);
    window.sessionStorage.removeItem(RESULTS_KEY);
  } catch {
    // Ignore storage errors
  }
}
