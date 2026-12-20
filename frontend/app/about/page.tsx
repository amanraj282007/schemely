import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink, Scale, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "About & Methodology",
  description:
    "How Schemely evaluates illustrative welfare scheme rules, reviews official portals, and protects citizen privacy.",
};

export default function AboutPage() {
  return (
    <div className="py-section-sm md:py-gutter-xl">
      <div className="max-w-4xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>

        <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <span className="font-mono text-mono-sm text-brand-green uppercase tracking-wider">
            TRANSPARENCY & METHODOLOGY
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green">
            About Schemely & Eligibility Rules
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Schemely is an independent citizen-first discovery tool built to help Indian households explore Central and key State government welfare programmes across 11 Indian languages without creating an account or sharing Aadhaar/PAN numbers.
          </p>

          <div
            role="note"
            className="rounded-lg border border-saffron/50 bg-saffron-container/40 p-gutter-md flex items-start gap-3"
          >
            <ShieldAlert className="w-5 h-5 text-on-saffron-container shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1 font-body text-body-sm text-forest-green">
              <strong>Indicative Guidance — Not an Official Government Portal</strong>
              <span>
                Schemely is an independent student/citizen-tech project and is <strong>not affiliated with any Central or State Government ministry</strong>. Eligibility statuses (Key Criteria Matched, More Info Needed, Not Eligible) are computed from summarized catalog rules for indicative guidance only. Never pay anyone to apply—official applications on <code>.gov.in</code> portals are free.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-2">
            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 font-title text-title-md text-forest-green">
                <Scale className="w-4 h-4 text-brand-green" aria-hidden="true" />
                <span>Rule-Based Eligibility Engine</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Schemes with structured conditions (age, household income, state residence, landholding, education, caste category, and disability) display exact Met, Missing, and Unmet checks. Schemes without structured catalog thresholds show &ldquo;More Info Needed&rdquo; so you can verify statutory rules directly on the portal.
              </p>
            </div>

            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 font-title text-title-md text-forest-green">
                <CheckCircle2 className="w-4 h-4 text-brand-green" aria-hidden="true" />
                <span>Data Sources, Dates &amp; Contact</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Catalog records combine hand-verified flagship ministry portals (reviewed 2026-12-01) with public structured exports from <code>myScheme.gov.in</code> (snapshot 2026-07-05). Found outdated criteria or a broken portal link? Report corrections at{" "}
                <a
                  href="https://github.com/amanraj282007/schemely/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green underline"
                >
                  github.com/amanraj282007/schemely/issues
                </a>{" "}
                or write to{" "}
                <a href="mailto:schemely.feedback@gmail.com" className="text-brand-green underline">
                  schemely.feedback@gmail.com
                </a>
                .
              </p>
            </div>
          </div>

          <div className="pt-gutter-md border-t border-light-surface-container flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/privacy"
              className="font-label text-label-md text-brand-green hover:text-forest-green"
            >
              Read Privacy & Voice Data Disclosure →
            </Link>
            <a
              href="https://www.myscheme.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-forest-green hover:text-brand-green"
            >
              <span>Visit National myScheme Portal</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
