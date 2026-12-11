import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="bg-pure-white border-t border-light-outline-variant py-section-sm">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          {/* Brand & Mission */}
          <div className="md:col-span-5 flex flex-col gap-gutter-md">
            <BrandLogo size={32} />
            <p className="font-body text-body-md text-light-on-surface-variant max-w-sm text-pretty">
              A citizen-first discovery and eligibility recommendation platform helping Indian households navigate public welfare programmes with clarity.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-forest-green uppercase tracking-wider">
              Platform
            </h3>
            <ul className="flex flex-col gap-gutter-sm">
              <li>
                <Link
                  href="/profile"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  Find Schemes For Me
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  Explore All Schemes
                </Link>
              </li>
              <li>
                <Link
                  href="/#categories"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-brand-green transition-colors duration-state-change"
                >
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Transparency & Sources */}
          <div className="md:col-span-4 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-forest-green uppercase tracking-wider">
              Transparency &amp; Sources
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              Scheme descriptions and eligibility rules in this application are illustrative for demonstration purposes. Schemely is not an official government portal. Always confirm current criteria, deadlines, and application steps on official government websites before applying.
            </p>
            <a
              href="https://www.myscheme.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
            >
              <span>Official myScheme Portal</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="pt-gutter-lg border-t border-light-surface-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Schemely Demo Platform · Illustrative Citizen Welfare Discovery
          </p>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            Verify on official portals before applying
          </p>
        </div>
      </div>
    </footer>
  );
}
