"use client";

import { motion } from "framer-motion";

export type CitizenSceneKey =
  | "farmer"
  | "student"
  | "women"
  | "senior"
  | "business"
  | "household"
  | "support";

export function CitizenIllustration({
  scene,
  className = "w-14 h-14",
}: {
  scene: CitizenSceneKey;
  className?: string;
}) {
  switch (scene) {
    case "farmer":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-green-container" />
          <motion.circle
            cx="48"
            cy="16"
            r="6"
            fill="#E8B75A"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d="M10 46C18 40 28 40 38 44C46 47 52 45 56 42V54H10V46Z" fill="#237A57" />
          <path d="M24 44V26" className="stroke-[#123C32] dark:stroke-[#6EE7B7]" strokeWidth="2.5" strokeLinecap="round" />
          <motion.path
            d="M24 34C18 33 15 28 16 23C21 23 24 27 24 34Z"
            className="fill-[#123C32] dark:fill-[#6EE7B7]"
            animate={{ rotate: [-2, 3, -2] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ originX: "24px", originY: "34px" }}
          />
          <path d="M24 30C30 29 33 24 32 19C27 19 24 23 24 30Z" fill="#237A57" />
        </svg>
      );
    case "student":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-saffron-container" />
          <path d="M12 25L32 15L52 25L32 35L12 25Z" className="fill-[#123C32] dark:fill-[#6EE7B7]" />
          <path d="M21 30V41C21 44 26 47 32 47C38 47 43 44 43 41V30L32 35L21 30Z" fill="#237A57" />
          <motion.path
            d="M49 26V39"
            stroke="#E8B75A"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ rotate: [-4, 4, -4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            style={{ originX: "49px", originY: "26px" }}
          />
          <circle cx="49" cy="40" r="2.5" className="fill-[#123C32] dark:fill-[#6EE7B7]" />
        </svg>
      );
    case "women":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-saffron-container" />
          <circle cx="32" cy="22" r="8" className="fill-[#123C32] dark:fill-[#6EE7B7]" />
          <path d="M18 49C18 40 24 34 32 34C40 34 46 40 46 49H18Z" fill="#237A57" />
          <motion.circle
            cx="47"
            cy="22"
            r="6"
            fill="#E8B75A"
            animate={{ y: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d="M44 22H50M47 19V25" stroke="#123C32" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "senior":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-green-container" />
          <circle cx="32" cy="22" r="8" className="fill-[#123C32] dark:fill-[#6EE7B7]" />
          <path d="M27 20C28.5 18.5 35.5 18.5 37 20" stroke="#F4F1E8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18 50C18 40 24 34 32 34C40 34 46 40 46 50H18Z" fill="#237A57" />
          <motion.path
            d="M47 30V50"
            stroke="#E8B75A"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
          <path d="M47 30C47 27 51 27 51 30" stroke="#E8B75A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "business":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-green-container" />
          <rect x="14" y="26" width="36" height="24" rx="4" className="fill-[#123C32] dark:fill-[#34D399]" />
          <path d="M12 26L17 16H47L52 26H12Z" fill="#E8B75A" />
          <rect x="26" y="34" width="12" height="16" rx="2" className="fill-green-container" />
          <motion.circle
            cx="47"
            cy="14"
            r="4"
            fill="#237A57"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
        </svg>
      );
    case "household":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-saffron-container" />
          <path d="M14 31L32 16L50 31V50H14V31Z" className="fill-[#123C32] dark:fill-[#34D399]" />
          <path d="M11 32L32 14L53 32" stroke="#237A57" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="27" y="36" width="10" height="14" rx="2" fill="#E8B75A" />
        </svg>
      );
    case "support":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="16" className="fill-green-container" />
          <circle cx="32" cy="32" r="15" className="stroke-[#123C32] dark:stroke-[#6EE7B7]" strokeWidth="3" />
          <motion.path
            d="M27 24H37M27 29H37M30 24C34 24 35 30 30 32L36 41"
            className="stroke-[#237A57] dark:stroke-[#FCD34D]"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        </svg>
      );
  }
}
