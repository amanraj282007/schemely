"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useI18n } from "@/components/i18n-provider";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="bg-pure-white/90 backdrop-blur-sm border-t border-light-outline-variant pt-section-sm pb-24 transition-colors">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          <div className="md:col-span-5 flex flex-col gap-gutter-md">
            <BrandLogo size={32} />
            <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
              {t.footer.mission}
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-forest-green uppercase tracking-wider">
              {t.footer.platformHeading}
            </h3>
            <ul className="flex flex-col gap-gutter-sm">
              <li>
                <Link
                  href="/profile"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  {t.nav.findSchemes}
                </Link>
              </li>
              <li>
                <Link
                  href="/assistant"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  {t.nav.voiceAssistant}
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  {t.nav.exploreSchemes}
                </Link>
              </li>
              <li>
                <Link
                  href="/#categories"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  {t.nav.categories}
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  {t.nav.howItWorks}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-forest-green uppercase tracking-wider">
              {t.footer.transparencyHeading}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {t.footer.transparencyBody}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="https://www.myscheme.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
              >
                <span>{t.footer.officialLink}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/about"
                className="font-label text-label-md text-forest-green hover:text-brand-green transition-colors"
              >
                {t.footer.aboutLink}
              </Link>
              <Link
                href="/privacy"
                className="font-label text-label-md text-forest-green hover:text-brand-green transition-colors"
              >
                {t.footer.privacyLink}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
