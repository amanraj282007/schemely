import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { api, ApiError, type Detail } from "@/lib/api";
import { CategoryIcon } from "@/components/catalog";
import { cn } from "@/lib/utils";

const labels: Record<string, string> = {
  age: "Age (years)",
  income: "Annual household income (INR)",
  occupation: "Occupation",
  state: "State or union territory",
  residence: "Residence",
  bpl: "Below Poverty Line (BPL) status",
  farmer: "Farmer status",
  landholding: "Landholding (hectares)",
  student: "Current student status",
  education: "Education level",
  disability: "Disability status",
  gender: "Gender",
  social_category: "Social category",
  minority: "Minority community status",
  employment: "Employment status",
  marital_status: "Marital status",
  street_vendor: "Street vendor status",
  pregnancy_or_recent_birth: "Pregnancy or recent birth",
  daughter_under_ten: "Girl child under ten in your care",
};

const comparisons: Record<string, string> = {
  eq: "must be",
  lte: "must be at most",
  gte: "must be at least",
  in: "must be one of",
};

function formatRuleValue(
  field: string,
  value: string | number | boolean | string[]
) {
  if (Array.isArray(value)) {
    return value.map((item) => item.replaceAll("_", " ")).join(", ");
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (field === "income" && typeof value === "number") {
    return `INR ${value.toLocaleString("en-IN")}`;
  }
  if (field === "landholding" && typeof value === "number") {
    return `${value} hectares`;
  }
  if (field === "age" && typeof value === "number") {
    return `${value} years`;
  }
  return String(value).replaceAll("_", " ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const scheme = await api<Detail>("/schemes/" + encodeURIComponent(id));
    return {
      title: scheme.name,
      description: scheme.description,
    };
  } catch {
    return { title: "Scheme Information" };
  }
}

export default async function SchemeDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let scheme: Detail;
  try {
    scheme = await api<Detail>("/schemes/" + encodeURIComponent(id));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const locationLabel = scheme.state || "Central Government";
  const primarySource = scheme.sources[0];

  return (
    <div className="py-gutter-xl">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-lg">
        {/* Breadcrumb Back Link */}
        <Link
          href="/schemes"
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-green hover:text-forest-green w-fit transition-colors duration-state-change"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Scheme Explorer</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Main Scheme Detail Content */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Overview Header Card */}
            <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="inline-flex items-center gap-gutter-sm">
                  <CategoryIcon category={scheme.category.id} />
                  <span className="font-label text-label-md text-brand-green uppercase tracking-wider">
                    {scheme.category.name}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span
                    className={cn(
                      "inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md",
                      scheme.state
                        ? "bg-saffron-container text-on-saffron-container"
                        : "bg-light-surface-container text-forest-green"
                    )}
                  >
                    {locationLabel}
                  </span>
                  {scheme.demo && (
                    <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                      Demo record
                    </span>
                  )}
                </div>
              </div>

              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green text-balance">
                {scheme.name}
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {scheme.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-surface-container">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Implementing Body
                  </span>
                  <span className="font-title text-title-md text-forest-green">
                    {scheme.department}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Key Benefits
                  </span>
                  <span className="font-title text-title-md text-forest-green">
                    {scheme.benefits}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Geographic Scope
                  </span>
                  <span className="font-title text-title-md text-forest-green">
                    {scheme.state ? `${scheme.state} State` : "All India (Central)"}
                  </span>
                </div>
              </div>
            </section>

            {/* Eligibility Criteria */}
            <section className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-forest-green">
                  Illustrative eligibility criteria
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  The Schemely matching engine evaluates these catalog rules. Confirm official guidelines before applying.
                </p>
              </div>

              {scheme.rules.length > 0 ? (
                <ul className="flex flex-col gap-gutter-md">
                  {scheme.rules.map(({ field, operator, value }, index) => (
                    <li key={index} className="flex items-start gap-gutter-sm">
                      <CheckCircle2
                        className="w-5 h-5 text-brand-green shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="font-body text-body-md text-light-on-surface text-pretty">
                        {labels[field] || field.replaceAll("_", " ")}{" "}
                        {comparisons[operator] || operator}{" "}
                        <strong className="font-label text-forest-green">
                          {formatRuleValue(field, value)}
                        </strong>
                        .
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  No structured rules are configured for this demo record; verify full eligibility directly on the official portal.
                </p>
              )}
            </section>

            {/* How to Verify & Apply */}
            <section className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <h2 className="font-headline text-headline-md text-forest-green">
                How to apply
              </h2>
              <div className="flex items-start gap-gutter-md">
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-green-container text-on-green-container shrink-0">
                  01
                </span>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {scheme.application_process}
                </p>
              </div>
              <div className="flex items-start gap-gutter-md">
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-saffron-container text-on-saffron-container shrink-0">
                  02
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Verify current enrollment windows, required certificates, and official application URLs through the responsible government portal below.
                </p>
              </div>
            </section>
          </div>

          {/* Right Sticky Action & Document Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg lg:sticky lg:top-24">
            {/* Official Portal Action Card */}
            <div className="bg-forest-green text-light-on-primary rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                <span className="font-label text-label-md text-saffron uppercase tracking-wider">
                  Official References
                </span>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-brand-green text-pure-white font-label text-label-sm">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Catalog Source</span>
                </span>
              </div>

              <h2 className="font-title text-title-lg text-pure-white">
                Verify on the official portal
              </h2>

              <p className="font-body text-body-sm text-light-inverse-primary text-pretty">
                Schemely does not collect applications directly. Always confirm final eligibility and submit through official government channels.
              </p>

              {scheme.sources.map((source) => (
                <div
                  key={source.url}
                  className="pt-gutter-sm border-t border-pure-white/15 flex flex-col gap-gutter-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-body text-body-sm text-light-inverse-primary">
                      {source.verification_status.replaceAll(";", " ·")}
                    </span>
                    <span className="font-mono text-mono-sm text-light-inverse-primary/80">
                      Last verified: {source.last_verified || "Pending verification"}
                    </span>
                  </div>

                  {source.application_url && (
                    <a
                      href={source.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-saffron text-light-on-tertiary font-label text-label-lg hover:bg-saffron-container transition-colors duration-state-change"
                    >
                      <span>Open application portal</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}

                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md font-label text-label-lg transition-colors duration-state-change",
                      source.application_url
                        ? "bg-pure-white/10 text-pure-white border border-pure-white/25 hover:bg-pure-white/20"
                        : "bg-saffron text-light-on-tertiary hover:bg-saffron-container"
                    )}
                  >
                    <span>Visit official reference</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              ))}

              {!primarySource && (
                <p className="font-body text-body-sm text-light-inverse-primary">
                  No official source URL is listed for this record yet.
                </p>
              )}

              <Link
                href="/profile"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-pure-white text-forest-green font-label text-label-md hover:bg-light-surface transition-colors duration-state-change"
              >
                <span>Check my profile against this scheme</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Required Documents Checklist */}
            <div className="bg-pure-white rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-forest-green">
                  Documents typically required
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Illustrative checklist. Confirm exact document requirements on the official portal.
                </p>
              </div>
              {scheme.documents.length > 0 ? (
                <ul className="flex flex-col gap-gutter-sm">
                  {scheme.documents.map((doc) => (
                    <li
                      key={doc.name}
                      className="flex items-start gap-gutter-sm font-body text-body-md text-light-on-surface"
                    >
                      <FileText
                        className="w-4 h-4 text-brand-green shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{doc.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Check the official portal for required documentation.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
