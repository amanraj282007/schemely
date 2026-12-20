"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, Mic } from "lucide-react";
import { motion } from "framer-motion";
import { api, ApiError, type Results } from "@/lib/api";
import { evaluateFallbackEligibility } from "@/lib/catalog-fallback";
import {
  type Answers,
  formatAnswer,
  payload,
  sections,
} from "@/lib/questions";
import { Button } from "@/components/ui/button";
import { Dashboard } from "@/components/results";
import { useI18n } from "@/components/i18n-provider";
import { localizeState } from "@/lib/i18n/schemes-hi";
import { StepTransition } from "@/components/motion";
import {
  clearSessionProfileState,
  loadSessionAnswers,
  loadSessionResults,
  saveSessionAnswers,
  saveSessionResults,
} from "@/lib/session-profile";
import { cn } from "@/lib/utils";

const STEP_TITLE_KEYS = [
  "personal",
  "economic",
  "education",
  "additional",
  "review",
] as const;

export function Questionnaire({ states }: { states: string[] }) {
  const { locale, t } = useI18n();
  const steps = sections(states);
  const allQuestions = steps.flatMap((step) => step.questions);
  const totalSteps = steps.length + 1;

  const heading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results | null>(null);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [focusStep, setFocusStep] = useState(false);

  useEffect(() => {
    const savedAnswers = loadSessionAnswers();
    const savedResults = loadSessionResults();
    if (Object.keys(savedAnswers).length > 0) {
      setAnswers(savedAnswers);
    }
    if (savedResults) {
      setResults(savedResults);
    }
  }, []);

  const review = index === steps.length;
  const visible = (review ? allQuestions : steps[index].questions).filter(
    (question) => !question.when || question.when(answers)
  );
  const stepKey = STEP_TITLE_KEYS[index];
  const title = t.questionnaire.stepLabels[stepKey];

  useEffect(() => {
    if (focusStep && !results) {
      heading.current?.focus();
    }
  }, [index, focusStep, results]);

  function changeStep(next: number) {
    if (next > index && !review && formRef.current) {
      if (!formRef.current.reportValidity()) {
        return;
      }
    }
    setError("");
    setFocusStep(true);
    setIndex(next);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (!review) {
      changeStep(index + 1);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await api<Results>("/eligibility/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload(allQuestions, answers)),
      });
      setOfflineFallback(false);
      saveSessionAnswers(answers);
      saveSessionResults(data);
      setResults(data);
    } catch (err) {
      if (!(err instanceof ApiError) || err.status >= 500) {
        const fallbackData = evaluateFallbackEligibility(
          payload(allQuestions, answers)
        );
        setOfflineFallback(true);
        saveSessionAnswers(answers);
        saveSessionResults(fallbackData);
        setResults(fallbackData);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  if (results) {
    return (
      <Dashboard
        results={results}
        states={states}
        answers={answers}
        offlineFallback={offlineFallback}
        edit={() => {
          setOfflineFallback(false);
          saveSessionResults(null);
          setResults(null);
        }}
      />
    );
  }

  const tabLabels = [
    t.questionnaire.tabPersonal,
    t.questionnaire.tabEconomic,
    t.questionnaire.tabEducation,
    t.questionnaire.tabAdditional,
    t.questionnaire.tabReview,
  ];
  const progressPercent = Math.round(((index + 1) / totalSteps) * 100);

  return (
    <div className="py-section-sm md:py-gutter-xl">
      <div className="max-w-3xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
        {/* Back link & Header */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.questionnaire.backHome}</span>
            </Link>

            <Link
              href="/assistant"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-forest-green bg-saffron-container px-gutter-md py-gutter-xs rounded-full hover:bg-saffron transition-colors duration-state-change"
            >
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.questionnaire.orUseVoice}</span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              {t.questionnaire.title}
            </h1>
            <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded-full bg-green-container text-on-green-container w-fit tabular-nums">
              {t.questionnaire.stepCounterPrefix} 0{index + 1}{" "}
              {t.questionnaire.stepCounterOf} 0{totalSteps}
            </span>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {t.questionnaire.subtitle}
          </p>
        </div>

        {/* 5-Step Animated Progress Bar & Step Tabs */}
        <div className="flex flex-col gap-gutter-sm">
          <div
            className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden"
            role="progressbar"
            aria-label="Questionnaire progress"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={index + 1}
          >
            <motion.div
              className="h-full bg-brand-green rounded-full"
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            />
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-xs"
            role="tablist"
            aria-label="Questionnaire steps"
          >
            {tabLabels.map((label, stepIdx) => {
              const isActive = stepIdx === index;
              const isCompleted = stepIdx < index;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => changeStep(stepIdx)}
                  className={cn(
                    "flex items-center justify-center py-gutter-xs px-gutter-sm rounded-sm font-label text-label-md transition-colors duration-state-change cursor-pointer",
                    isActive
                      ? "bg-forest-green text-pure-white border border-brand-green shadow-sm"
                      : isCompleted
                        ? "bg-light-surface-container-low border border-brand-green/50 text-forest-green hover:border-brand-green"
                        : "bg-pure-white border border-light-outline-variant text-light-on-surface-variant hover:border-brand-green"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Questionnaire Card */}
        <form
          ref={formRef}
          onSubmit={submit}
          className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-xl"
        >
          <StepTransition stepKey={index}>
            <section className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                  {t.questionnaire.stepCounterPrefix} {index + 1} · {title}
                </span>
                <h2
                  ref={heading}
                  tabIndex={-1}
                  className="font-headline text-headline-md text-forest-green focus:outline-none"
                >
                  {title}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {review
                    ? t.questionnaire.reviewPrompt
                    : visible.some((q) => q.required)
                      ? t.questionnaire.compulsoryPrompt
                      : t.questionnaire.fillPrompt}
                </p>
              </div>

              {review ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md">
                  {visible.map((question) => {
                    const raw = answers[question.key]?.trim();
                    const qLabel =
                      t.questionnaire.questions[question.key] || question.label;
                    const formatted = raw
                      ? question.key === "state"
                        ? localizeState(raw, locale) || raw
                        : t.questionnaire.options[raw] || formatAnswer(raw)
                      : t.questionnaire.notProvided;

                    return (
                      <div
                        key={question.key}
                        className="flex flex-col gap-gutter-xs"
                      >
                        <dt className="font-label text-label-md text-light-on-surface-variant">
                          {qLabel}
                        </dt>
                        <dd
                          className={cn(
                            "font-title text-title-md",
                            raw
                              ? "text-forest-green"
                              : "text-light-on-surface-variant"
                          )}
                        >
                          {formatted}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {visible.map((question) => {
                    const value = answers[question.key] || "";
                    const update = (nextVal: string) =>
                      setAnswers((previous) => {
                        const updated = {
                          ...previous,
                          [question.key]: nextVal,
                        };
                        saveSessionAnswers(updated);
                        return updated;
                      });
                    const inputId = `field-${question.key}`;
                    const qLabel =
                      t.questionnaire.questions[question.key] || question.label;

                    return (
                      <div
                        key={question.key}
                        className="flex flex-col gap-gutter-xs"
                      >
                        <label
                          htmlFor={inputId}
                          className="font-label text-label-md text-forest-green"
                        >
                          {qLabel}
                          {question.required ? (
                            <span aria-hidden="true" className="text-saffron-dark font-bold ml-1">*</span>
                          ) : (
                            <span className="ml-1.5 font-normal text-label-sm text-light-on-surface-variant">
                              ({t.questionnaire.optionalTag})
                            </span>
                          )}
                        </label>
                        {question.type === "select" ? (
                          <select
                            id={inputId}
                            required={Boolean(question.required)}
                            aria-required={question.required ? "true" : undefined}
                            value={value}
                            onChange={(event) => update(event.target.value)}
                            className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                          >
                            <option value="">
                              {question.required
                                ? t.questionnaire.selectRequiredOption
                                : t.questionnaire.chooseOrSkip}
                            </option>
                            {question.options?.map((option) => (
                              <option value={option} key={option}>
                                {question.key === "state"
                                  ? localizeState(option, locale) || option
                                  : t.questionnaire.options[option] ||
                                    formatAnswer(option)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={inputId}
                            type={question.type}
                            required={Boolean(question.required)}
                            aria-required={question.required ? "true" : undefined}
                            value={value}
                            onChange={(event) => update(event.target.value)}
                            min={question.min}
                            max={question.max}
                            step={question.step}
                            maxLength={
                              question.type === "text" ? 100 : undefined
                            }
                            placeholder={
                              question.key === "income"
                                ? "e.g. 150000"
                                : question.key === "age"
                                  ? "e.g. 32"
                                  : question.key === "landholding"
                                    ? "e.g. 1.5"
                                    : undefined
                            }
                            className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </StepTransition>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="rounded-lg border border-light-error/30 bg-light-error-container/40 px-gutter-md py-gutter-sm font-body text-body-md text-light-on-error-container"
            >
              {error}
            </motion.div>
          )}

          {/* Step Navigation Footer */}
          <div className="pt-gutter-lg border-t border-light-surface-container flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <Button
                type="button"
                variant="secondary"
                disabled={loading || index === 0}
                onClick={() => changeStep(index - 1)}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t.questionnaire.previous}</span>
              </Button>
              {Object.keys(answers).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearSessionProfileState();
                    setAnswers({});
                    setError("");
                    setIndex(0);
                  }}
                  className="font-label text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer px-2 py-1"
                >
                  {t.questionnaire.clearAnswers}
                </button>
              )}
            </div>

            <Button type="submit" disabled={loading}>
              <span>
                {loading
                  ? t.questionnaire.checking
                  : review
                    ? t.questionnaire.seeResults
                    : t.questionnaire.next}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </form>

        {/* Privacy Assurance */}
        <div className="flex items-center justify-center gap-gutter-sm text-light-on-surface-variant text-center">
          <Lock
            className="w-4 h-4 text-brand-green shrink-0"
            aria-hidden="true"
          />
          <p className="font-body text-body-sm">{t.questionnaire.privacyNote}</p>
        </div>
      </div>
    </div>
  );
}
