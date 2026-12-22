"use client";

import { useEffect, useState } from "react";
import { Building2, ChevronDown, Loader2 } from "lucide-react";
import { api, type Detail, type Scheme } from "@/lib/api";
import { getFallbackDetail } from "@/lib/catalog-fallback";
import { useI18n } from "@/components/i18n-provider";
import { localizeScheme } from "@/lib/i18n/schemes-hi";
import { NearbyOfficeFinder } from "@/components/nearby-office-finder";

type OfficesPageViewProps = {
  schemes: Scheme[];
  initialDetail?: Detail | null;
};

export function OfficesPageView({
  schemes,
  initialDetail = null,
}: OfficesPageViewProps) {
  const { locale } = useI18n();
  const isHindi = locale === "hi";

  const [selectedId, setSelectedId] = useState<string>(initialDetail?.id || "");
  const [selectedDetail, setSelectedDetail] = useState<Detail | null>(initialDetail);
  const [loadingScheme, setLoadingScheme] = useState(false);

  useEffect(() => {
    setSelectedId(initialDetail?.id || "");
    setSelectedDetail(initialDetail);
  }, [initialDetail]);

  const handleSchemeChange = async (nextId: string) => {
    setSelectedId(nextId);
    if (!nextId) {
      setSelectedDetail(null);
      return;
    }

    setLoadingScheme(true);
    try {
      const detail = await api<Detail>(`/schemes/${encodeURIComponent(nextId)}`);
      setSelectedDetail(detail);
    } catch {
      const fb = getFallbackDetail(nextId);
      setSelectedDetail(fb || null);
    } finally {
      setLoadingScheme(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Top Scheme Selector Strip so Required Documents & Office Type tailor cleanly */}
        <section className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-1 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-brand-green">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isHindi
                    ? "लाइव लोकेशन • नज़दीकी आवेदन केंद्र"
                    : "Live Location • Physical Government Centres"}
                </span>
              </div>
              <h1 className="font-display text-display-sm text-forest-green">
                {isHindi
                  ? "नज़दीकी सरकारी कार्यालय और दस्तावेज़"
                  : "Nearby Govt Application Offices & Documents"}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                {isHindi
                  ? "चाहे तो किसी विशेष योजना का चयन करें (ताकि उस योजना के सटीक दस्तावेज़ दिखें), फिर अपनी लाइव लोकेशन चालू करें।"
                  : "Optionally pick the specific scheme you want to apply for so the required documents popup matches it, then turn on Live Location."}
              </p>
            </div>

            <div className="w-full sm:w-80 flex flex-col gap-1.5">
              <label
                htmlFor="office-scheme-select"
                className="font-label text-label-sm text-forest-green flex items-center justify-between"
              >
                <span>
                  {isHindi
                    ? "योजना चुनें (वैकल्पिक)"
                    : "Select Scheme (Optional)"}
                </span>
                {loadingScheme && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-green" aria-hidden="true" />
                )}
              </label>
              <div className="relative">
                <select
                  id="office-scheme-select"
                  value={selectedId}
                  onChange={(e) => void handleSchemeChange(e.target.value)}
                  className="w-full appearance-none pl-3 pr-9 py-2.5 rounded-lg border border-light-outline bg-light-surface-container-low text-light-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-brand-green cursor-pointer"
                >
                  <option value="">
                    {isHindi
                      ? "सामान्य सरकारी योजना आवेदन (सभी प्रमुख केंद्र)"
                      : "General Govt Scheme Application (Standard KYC Docs)"}
                  </option>
                  {schemes.map((s) => {
                    const loc = localizeScheme(s, locale);
                    return (
                      <option key={s.id} value={s.id}>
                        {loc.name || s.name}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-light-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main Nearby Office Locator + Required Documents Popup */}
        <NearbyOfficeFinder scheme={selectedDetail || undefined} />
      </div>
    </div>
  );
}
