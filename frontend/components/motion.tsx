"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function FadeIn({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroEntrance({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 210,
        damping: 22,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
}) {
  return (
    <motion.div
      initial="hidden"
      animate={immediate ? "visible" : undefined}
      whileInView={immediate ? undefined : "visible"}
      viewport={immediate ? undefined : { once: true, amount: "some" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.02,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.28, ease: [0.2, 0, 0, 1] },
        },
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StepTransition({
  stepKey,
  children,
}: {
  stepKey: string | number;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduced) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (frame >= totalFrames) window.clearInterval(timer);
    }, 18);
    return () => window.clearInterval(timer);
  }, [inView, reduced, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function VoiceWaveform({
  active,
  speaking,
  level = 0.4,
}: {
  active: boolean;
  speaking?: boolean;
  level?: number;
}) {
  const reduced = useReducedMotion();
  const bars = [0.45, 0.75, 1, 0.65, 0.9, 0.55, 0.8, 0.5, 0.7, 0.4];

  return (
    <div
      className="flex items-center justify-center gap-1 h-10"
      aria-hidden="true"
    >
      {bars.map((base, idx) => {
        const dynamicHeight = active || speaking ? Math.max(0.25, Math.min(1, base * (0.55 + level))) : 0.2;
        return (
          <motion.span
            key={idx}
            className="w-1.5 rounded-full bg-brand-green"
            animate={
              reduced || (!active && !speaking)
                ? { scaleY: active || speaking ? 0.65 : 0.25, opacity: active || speaking ? 0.9 : 0.35 }
                : {
                    scaleY: [0.28, dynamicHeight, 0.36, dynamicHeight * 0.85, 0.28],
                    opacity: [0.65, 1, 0.75, 1, 0.65],
                  }
            }
            transition={{
              duration: 0.9 + (idx % 3) * 0.18,
              repeat: active || speaking ? Infinity : 0,
              ease: "easeInOut",
              delay: idx * 0.05,
            }}
            style={{ height: "36px", originY: 0.5 }}
          />
        );
      })}
    </div>
  );
}

export function CyclingAccentWord({
  words,
  intervalMs = 2400,
}: {
  words: string[];
  intervalMs?: number;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced || words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, reduced, words.length]);

  const activeWord = words[index % words.length] || "";

  return (
    <span className="relative inline-flex items-center overflow-hidden align-bottom px-2.5 py-0.5 rounded-md bg-saffron-container text-on-saffron-container border border-saffron/40 font-display">
      <AnimatePresence mode="wait">
        <motion.span
          key={activeWord}
          initial={reduced ? false : { y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: -16, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          className="inline-block"
        >
          {activeWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ScoreRing({
  value,
  total,
  label,
  color = "#237A57",
}: {
  value: number;
  total: number;
  label: string;
  color?: string;
}) {
  const reduced = useReducedMotion();
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;
  const offset = circumference * (1 - ratio);

  return (
    <div className="relative inline-flex items-center justify-center w-16 h-16 shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-light-surface-container-highest"
        />
        <motion.circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.2, 0, 0, 1] }}
        />
      </svg>
      <span className="absolute font-mono text-mono-sm font-semibold text-forest-green tabular-nums">
        {label}
      </span>
    </div>
  );
}
