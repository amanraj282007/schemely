"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { api, type Results } from "@/lib/api";
import {
  type Answers,
  formatAnswer,
  payload,
  sections,
} from "@/lib/questions";
import { Button } from "@/components/ui/button";
import { Dashboard } from "@/components/results";
import { cn } from "@/lib/utils";

const STEP_TAB_LABELS = [
  "1. Personal",
  "2. Economic",
  "3. Education",
  "4. Additional",
  "5. Review",
];

export function Questionnaire({ states }: { states: string[] }) {
  const steps = sections(states);
  const allQuestions = steps.flatMap((step) => step.questions);
  const totalSteps = steps.length + 1; // 4 question sections + 1 review step = 5

  const heading = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results | null>(null);
  const [focusStep, setFocusStep] = useState(false);

  const review = index === steps.length;
  const visible = (review ? allQuestions : steps[index].questions).filter(
    (question) => !question.when || question.when(answers)
  );
  const title = review ? "Review your answers" : steps[index].title;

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
      setResults(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not check eligibility. Please try again."
      );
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
        edit={() => setResults(null)}
      />
    );
  }

  const progressPercent = Math.round(((index + 1) / totalSteps) * 100);

  return (
    <div className="py-section-sm md:py-gutter-xl">
      <div className="max-w-3xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
        {/* Back link & Header */}
        <div className="flex flex-col gap-gutter-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Homepage</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
              Personalized eligibility check
            </h1>
            <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded-full bg-green-container text-on-green-container w-fit tabular-nums">
              STEP 0{index + 1} OF 0{totalSteps}
            </span>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Answer five quick sections to see central and state welfare schemes that match your household circumstances. Your answers stay in this session only.
          </p>
        </div>

        {/* 5-Step Progress Bar & Step Tabs */}
        <div className="flex flex-col gap-gutter-sm">
          <div
            className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden"
            role="progressbar"
            aria-label="Questionnaire progress"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={index + 1}
          >
            <div
              className="h-full bg-brand-green rounded-full transition-all duration-surface-enter"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-xs"
            role="tablist"
            aria-label="Questionnaire steps"
          >
            {STEP_TAB_LABELS.map((label, stepIdx) => {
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
                      ? "bg-green-container text-on-green-container"
                      : isCompleted
                        ? "bg-light-surface-container-low border border-brand-green/40 text-forest-green hover:border-brand-green"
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
          <section className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                Step {index + 1} · {title}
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
                  ? "Check your answers before submitting. Unanswered fields are marked as Not provided and can be updated anytime."
                  : "Share what you know and leave any question blank if you prefer."}
              </p>
            </div>

            {review ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md">
                {visible.map((question) => {
                  const raw = answers[question.key]?.trim();
                  return (
                    <div
                      key={question.key}
                      className="flex flex-col gap-gutter-xs"
                    >
                      <dt className="font-label text-label-md text-light-on-surface-variant">
                        {question.label}
                      </dt>
                      <dd
                        className={cn(
                          "font-title text-title-md",
                          raw
                            ? "text-forest-green"
                            : "text-light-on-surface-variant"
                        )}
                      >
                        {raw ? formatAnswer(raw) : "Not provided"}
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
                    setAnswers((previous) => ({
                      ...previous,
                      [question.key]: nextVal,
                    }));
                  const inputId = `field-${question.key}`;

                  return (
                    <div
                      key={question.key}
                      className="flex flex-col gap-gutter-xs"
                    >
                      <label
                        htmlFor={inputId}
                        className="font-label text-label-md text-forest-green"
                      >
                        {question.label}
                      </label>
                      {question.type === "select" ? (
                        <select
                          id={inputId}
                          value={value}
                          onChange={(event) => update(event.target.value)}
                          className="w-full rounded-md border border-light-outline-variant bg-pure-white px-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
                        >
                          <option value="">Choose or skip</option>
                          {question.options?.map((option) => (
                            <option value={option} key={option}>
                              {formatAnswer(option)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={inputId}
                          type={question.type}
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

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-light-error/30 bg-light-error-container/40 px-gutter-md py-gutter-sm font-body text-body-md text-light-on-error-container"
            >
              {error}
            </div>
          )}

          {/* Step Navigation Footer */}
          <div className="pt-gutter-lg border-t border-light-surface-container flex items-center justify-between gap-gutter-md">
            <Button
              type="button"
              variant="secondary"
              disabled={loading || index === 0}
              onClick={() => changeStep(index - 1)}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </Button>

            <Button type="submit" disabled={loading}>
              <span>
                {loading
                  ? "Checking eligibility…"
                  : review
                    ? "See My Results"
                    : "Next"}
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
          <p className="font-body text-body-sm">
            No Aadhaar, PAN, or bank details required. Your responses are used solely to filter illustrative scheme criteria.
          </p>
        </div>
      </div>
    </div>
  );
}
