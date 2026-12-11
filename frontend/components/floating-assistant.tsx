"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mic } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/components/i18n-provider";

export function FloatingAssistantButton() {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname === "/assistant") return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.3 }}
      className="fixed bottom-5 right-5 z-40"
    >
      <Link
        href="/assistant"
        aria-label={t.assistant.floatingLabel}
        className="group inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-forest-green text-pure-white shadow-lg border border-saffron/40 hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2"
      >
        <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-saffron text-light-on-tertiary">
          <Mic className="w-4 h-4" aria-hidden="true" />
        </span>
        <span className="font-label text-label-md hidden sm:inline">
          {t.assistant.floatingLabel}
        </span>
      </Link>
    </motion.div>
  );
}
