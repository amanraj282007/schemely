"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mic } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/components/i18n-provider";

export function FloatingAssistantButton() {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname === "/assistant" || pathname === "/profile") return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.3 }}
      className="fixed bottom-4 right-4 z-30 hidden md:block no-print"
    >
      <Link
        href="/assistant"
        aria-label={t.assistant.floatingLabel}
        className="group inline-flex items-center gap-2 pl-2.5 pr-3.5 py-2 rounded-full bg-forest-green text-pure-white shadow-lg border border-saffron/40 hover:bg-brand-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2"
      >
        <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-saffron text-light-on-tertiary">
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="font-label text-label-sm">
          {t.assistant.floatingLabel}
        </span>
      </Link>
    </motion.div>
  );
}
