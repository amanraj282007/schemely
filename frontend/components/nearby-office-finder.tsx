"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckSquare,
  Compass,
  ExternalLink,
  FileCheck2,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Printer,
  Search,
  ShieldAlert,
  Square,
} from "lucide-react";
import {
  api,
  ApiError,
  type Detail,
  type NearbyOfficesResponse,
  type NearbyPlace,
  type OfficeType,
} from "@/lib/api";
import { useI18n } from "@/components/i18n-provider";
import { localizeDocumentName } from "@/lib/i18n/schemes-hi";
import {
  buildGuidanceTip,
  DEFAULT_KYC_DOCUMENTS,
  getOfficeMeta,
  mapSchemeToOfficeType,
  OFFICE_OPTIONS,
} from "@/lib/office-types";
import { cn } from "@/lib/utils";

type SearchQuery =
  | { mode: "coords"; lat: number; lon: number }
  | { mode: "text"; value: string };

type NearbyOfficeFinderProps = {
  scheme?: Detail;
  defaultOfficeType?: OfficeType;
};

const QUICK_PINS = [
  { pin: "233001", label: "Ghazipur (233001)" },
  { pin: "110001", label: "New Delhi (110001)" },
  { pin: "560001", label: "Bengaluru (560001)" },
];

export function NearbyOfficeFinder({
  scheme,
  defaultOfficeType,
}: NearbyOfficeFinderProps) {
  const { locale } = useI18n();
  const isHindi = locale === "hi";

  const recommendedType = useMemo(
    () => defaultOfficeType || mapSchemeToOfficeType(scheme),
    [defaultOfficeType, scheme],
  );

  const [officeType, setOfficeType] = useState<OfficeType>(recommendedType);
  const [queryInput, setQueryInput] = useState("");
  const [activeQuery, setActiveQuery] = useState<SearchQuery | null>(null);
  const [data, setData] = useState<NearbyOfficesResponse | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const documents = useMemo(() => {
    if (scheme?.documents && scheme.documents.length > 0) {
      return scheme.documents.map((doc) => ({
        key: doc.name,
        label: localizeDocumentName(doc.name, locale),
      }));
    }
    return DEFAULT_KYC_DOCUMENTS.map((docName) => ({
      key: docName,
      label: localizeDocumentName(docName, locale),
    }));
  }, [scheme, locale]);

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const checkedCount = documents.filter((d) => checkedDocs[d.key]).length;

  const toggleDoc = (key: string) => {
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const fetchOffices = useCallback(
    async (query: SearchQuery, chosenType: OfficeType) => {
      setLoading(true);
      setErrorMsg(null);

      const params = new URLSearchParams();
      params.set("office_type", chosenType);
      if (query.mode === "coords") {
        params.set("lat", query.lat.toFixed(6));
        params.set("lon", query.lon.toFixed(6));
      } else {
        const trimmed = query.value.trim();
        if (/^\d{6}$/.test(trimmed)) {
          params.set("pin", trimmed);
        } else {
          params.set("q", trimmed);
        }
      }

      try {
        const res = await api<NearbyOfficesResponse>(
          `/offices/nearby?${params.toString()}`,
        );
        setData(res);
        setActiveQuery(query);
        setSelectedPlace(res.places[0] ?? null);
      } catch (err) {
        if (err instanceof ApiError) {
          setErrorMsg(err.message);
        } else {
          setErrorMsg(
            isHindi
              ? "नज़दीकी केंद्र खोजने में समस्या आई। कृपया पिन कोड जांचें या दोबारा प्रयास करें।"
              : "Could not look up nearby offices right now. Please check the PIN code or try again.",
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [isHindi],
  );

  const handleUseGps = () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg(
        isHindi
          ? "आपका ब्राउज़र लाइव लोकेशन सपोर्ट नहीं करता। कृपया नीचे 6 अंकों का पिन कोड या शहर दर्ज करें।"
          : "Your browser does not support GPS location. Please enter your 6-digit PIN code or town below.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const query: SearchQuery = {
          mode: "coords",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        void fetchOffices(query, officeType);
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setErrorMsg(
            isHindi
              ? "लोकेशन की अनुमति अस्वीकार की गई। कोई बात नहीं — नीचे अपना 6 अंकों का पिन कोड या शहर लिखें।"
              : "Location permission was declined. No worries — type your 6-digit PIN code or town below.",
          );
        } else {
          setErrorMsg(
            isHindi
              ? "लाइव लोकेशन प्राप्त नहीं हो सकी। कृपया 6 अंकों का पिन कोड या शहर दर्ज करें।"
              : "Could not detect GPS location. Please enter a 6-digit PIN code or town instead.",
          );
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryInput.trim();
    if (!cleaned) {
      setErrorMsg(
        isHindi
          ? "कृपया 6 अंकों का पिन कोड (जैसे 233001) या शहर/जिले का नाम लिखें।"
          : "Please enter a 6-digit PIN code (e.g. 233001) or your town/district name.",
      );
      return;
    }
    void fetchOffices({ mode: "text", value: cleaned }, officeType);
  };

  const handleOfficeTypeChange = (nextType: OfficeType) => {
    setOfficeType(nextType);
    if (activeQuery) {
      void fetchOffices(activeQuery, nextType);
    }
  };

  const handleQuickPin = (pin: string) => {
    setQueryInput(pin);
    void fetchOffices({ mode: "text", value: pin }, officeType);
  };

  const mapLat = selectedPlace?.lat ?? data?.center.lat ?? 20.5937;
  const mapLon = selectedPlace?.lon ?? data?.center.lon ?? 78.9629;
  const delta = selectedPlace ? 0.025 : data ? 0.045 : 7.5;
  const bbox = `${(mapLon - delta).toFixed(5)},${(mapLat - delta).toFixed(5)},${(mapLon + delta).toFixed(5)},${(mapLat + delta).toFixed(5)}`;
  const osmEmbedUrl = data
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${mapLat.toFixed(6)},${mapLon.toFixed(6)}`
    : null;
  const osmFullUrl = data
    ? `https://www.openstreetmap.org/?mlat=${mapLat.toFixed(6)}&mlon=${mapLon.toFixed(6)}#map=15/${mapLat.toFixed(5)}/${mapLon.toFixed(5)}`
    : null;

  const currentMeta = getOfficeMeta(officeType);
  const guidanceText = buildGuidanceTip(scheme, officeType, isHindi);

  return (
    <section
      id="nearby-office-finder"
      className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg shadow-sm"
      aria-labelledby="nearby-office-heading"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-brand-green">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHindi
                ? "ऑफलाइन आवेदन सहायता • लाइव लोकेशन व पिन कोड"
                : "Offline Application Help • Live Location & PIN Lookup"}
            </span>
          </div>
          <h2
            id="nearby-office-heading"
            className="font-headline text-headline-md text-forest-green"
          >
            {isHindi
              ? "नज़दीकी आवेदन केंद्र और दस्तावेज़ चेकलिस्ट"
              : "Find Nearest Application Office & Documents to Carry"}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            {guidanceText}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={locating || loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-md shadow-xs disabled:opacity-60 cursor-pointer shrink-0"
        >
          {locating ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="w-4 h-4 text-saffron" aria-hidden="true" />
          )}
          <span>
            {locating
              ? isHindi
                ? "लोकेशन प्राप्त हो रही है..."
                : "Detecting location..."
              : isHindi
                ? "मेरी लाइव लोकेशन उपयोग करें"
                : "Use My Live Location"}
          </span>
        </button>
      </div>

      {/* Office Type Filter Pills + PIN/City Search */}
      <div className="flex flex-col gap-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
            {isHindi ? "केंद्र का प्रकार:" : "Office Type:"}
          </span>
          {OFFICE_OPTIONS.map((opt) => {
            const active = officeType === opt.id;
            const isRecommended = Boolean(scheme) && opt.id === recommendedType;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleOfficeTypeChange(opt.id)}
                className={cn(
                  "px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors cursor-pointer inline-flex items-center gap-1.5",
                  active
                    ? "bg-forest-green text-light-on-primary border-forest-green"
                    : "bg-pure-white text-forest-green border-light-outline-variant hover:border-brand-green",
                )}
              >
                <span>{isHindi ? opt.labelHi : opt.label}</span>
                {isRecommended && (
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded-full uppercase tracking-wide font-semibold",
                      active
                        ? "bg-saffron text-light-on-surface"
                        : "bg-saffron-container text-on-saffron-container",
                    )}
                  >
                    {isHindi ? "सुझाया" : "Best Match"}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleTextSubmit}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={
                isHindi
                  ? "6 अंकों का पिन कोड (जैसे 233001) या शहर / जिला लिखें..."
                  : "Enter 6-digit PIN code (e.g. 233001) or town / district..."
              }
              aria-label={
                isHindi
                  ? "पिन कोड या शहर दर्ज करें"
                  : "Enter 6-digit PIN code or town"
              }
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-light-outline bg-pure-white text-light-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 rounded-lg bg-brand-green text-pure-white hover:bg-forest-green transition-colors font-label text-label-md inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <MapPin className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {loading
                ? isHindi
                  ? "खोज रहा है..."
                  : "Searching..."
                : isHindi
                  ? "केंद्र खोजें"
                  : "Find Offices"}
            </span>
          </button>
        </form>

        {/* Quick-try chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-body text-light-on-surface-variant">
            {isHindi ? "त्वरित उदाहरण:" : "Try sample PIN:"}
          </span>
          {QUICK_PINS.map((item) => (
            <button
              key={item.pin}
              type="button"
              onClick={() => handleQuickPin(item.pin)}
              className="px-2.5 py-1 rounded-md border border-light-outline-variant bg-pure-white hover:border-brand-green font-mono text-[11px] text-forest-green transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Error Banner */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-saffron bg-saffron-container/40 px-4 py-3 flex items-start gap-2.5 text-sm text-light-on-surface"
        >
          <AlertCircle
            className="w-4 h-4 text-on-saffron-container shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Split Body: Left = Map + Offices, Right = Interactive Documents Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Map + Office Results (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {!data && !loading && (
            <div className="rounded-xl border border-dashed border-light-outline bg-light-surface-container-low p-6 flex flex-col items-center text-center gap-3">
              <div className="w-11 h-11 rounded-full bg-green-container text-on-green-container flex items-center justify-center">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-title text-title-md text-forest-green">
                  {isHindi
                    ? "अपना स्थान चुनें — पास के केंद्र तुरंत देखें"
                    : "Choose Location to View Nearest Centres"}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {isHindi
                    ? `हम आपकी निजता का सम्मान करते हैं — GPS केवल आपके क्लिक पर चालू होता है। अभी "${currentMeta.labelHi}" खोजने के लिए लाइव लोकेशन दबाएँ या पिन कोड लिखें।`
                    : `We respect your privacy — GPS only runs when you click. Tap Live Location or enter any PIN code to find nearby ${currentMeta.label} centres.`}
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-8 flex flex-col items-center justify-center gap-3">
              <Loader2
                className="w-7 h-7 animate-spin text-brand-green"
                aria-hidden="true"
              />
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {isHindi
                  ? "OpenStreetMap व इंडिया पोस्ट से नज़दीकी केंद्र लोड हो रहे हैं..."
                  : "Fetching nearest public offices from OpenStreetMap & India Post..."}
              </p>
            </div>
          )}

          {data && !loading && (
            <>
              {/* Center bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
                <div className="inline-flex items-center gap-1.5 text-forest-green font-medium">
                  <MapPin
                    className="w-3.5 h-3.5 text-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {isHindi ? "केंद्र बिंदु:" : "Search centre:"}{" "}
                    <strong>{data.center.label}</strong>
                  </span>
                </div>
                {osmFullUrl && (
                  <a
                    href={osmFullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-green hover:underline font-medium"
                  >
                    <span>
                      {isHindi ? "पूरा नक्शा खोलें" : "Open Full Map"}
                    </span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              {/* OpenStreetMap Interactive Embed */}
              {osmEmbedUrl && (
                <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                  <iframe
                    src={osmEmbedUrl}
                    title={
                      isHindi
                        ? "नज़दीकी सरकारी केंद्र नक्शा"
                        : "Nearby government & service centres map"
                    }
                    className="w-full h-64 sm:h-72 border-0"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Places List */}
              {data.places.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs text-light-on-surface-variant px-1">
                    <span>
                      {isHindi
                        ? `${data.places.length} नज़दीकी केंद्र मिले (दूरी के अनुसार)`
                        : `${data.places.length} nearby centres found (sorted by distance)`}
                    </span>
                    <span>
                      {isHindi
                        ? "नक्शे पर पिन करने के लिए क्लिक करें"
                        : "Tap card to pin on map"}
                    </span>
                  </div>

                  {data.places.map((place) => {
                    const isSelected = selectedPlace?.id === place.id;
                    return (
                      <div
                        key={place.id}
                        onClick={() => setSelectedPlace(place)}
                        className={cn(
                          "rounded-lg border p-3.5 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                          isSelected
                            ? "border-brand-green bg-green-container/25 shadow-xs"
                            : "border-light-outline-variant bg-light-surface-container-low hover:border-brand-green",
                        )}
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-title text-title-sm text-forest-green truncate">
                              {place.name}
                            </span>
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-green-container text-on-green-container shrink-0">
                              ~{place.distance_km.toFixed(1)} km
                            </span>
                            <span className="font-label text-[11px] px-2 py-0.5 rounded-full bg-pure-white border border-light-outline-variant text-light-on-surface-variant shrink-0">
                              {place.category_label}
                            </span>
                          </div>
                          {place.address && (
                            <p className="font-body text-body-xs text-light-on-surface-variant line-clamp-2">
                              {place.address}
                            </p>
                          )}
                        </div>

                        <a
                          href={place.directions_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-sm shrink-0"
                        >
                          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isHindi ? "दिशा-निर्देश" : "Directions"}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2">
                  <p className="font-body text-body-sm text-forest-green font-medium">
                    {isHindi
                      ? "इस क्षेत्र में OpenStreetMap पर सीधे चिह्नित केंद्र नहीं मिले — नीचे दिए गए Google Maps लिंक से तुरंत दिशा देखें:"
                      : "OpenStreetMap had sparse office tags right at this pin — open instant Google Maps search results below:"}
                  </p>
                </div>
              )}

              {/* Direct Google Maps Fallback Search Links */}
              {data.fallback_search_links.length > 0 && (
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {isHindi
                      ? "Google Maps पर सीधे नज़दीकी केंद्र खोजें:"
                      : "Direct Turn-by-Turn Search on Google Maps:"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {data.fallback_search_links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pure-white border border-light-outline-variant hover:border-brand-green text-forest-green font-body text-body-xs transition-colors"
                      >
                        <Navigation
                          className="w-3 h-3 text-brand-green"
                          aria-hidden="true"
                        />
                        <span>{link.label}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Interactive Documents to Carry Checklist (5 cols) */}
        <div className="lg:col-span-5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2
                className="w-5 h-5 text-brand-green shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-forest-green">
                {isHindi
                  ? "साथ ले जाने वाले दस्तावेज़"
                  : "Documents to Carry"}
              </h3>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-green-container text-on-green-container">
              {checkedCount} / {documents.length}{" "}
              {isHindi ? "तैयार" : "ready"}
            </span>
          </div>

          <p className="font-body text-body-xs text-light-on-surface-variant">
            {isHindi
              ? "केंद्र जाने से पहले जो दस्तावेज़ आपके पास तैयार हैं, उन पर टिक लगाएँ (मूल प्रति + 2 फोटोकॉपी साथ रखें):"
              : "Tick off documents you have ready before visiting the office (carry originals + 2 photocopies):"}
          </p>

          {/* Progress bar */}
          <div className="w-full h-1.5 rounded-full bg-pure-white overflow-hidden border border-light-outline-variant">
            <div
              className="h-full bg-brand-green transition-all duration-300"
              style={{
                width: `${documents.length > 0 ? Math.round((checkedCount / documents.length) * 100) : 0}%`,
              }}
            />
          </div>

          <ul className="flex flex-col gap-2">
            {documents.map((doc) => {
              const checked = Boolean(checkedDocs[doc.key]);
              return (
                <li key={doc.key}>
                  <button
                    type="button"
                    onClick={() => toggleDoc(doc.key)}
                    aria-pressed={checked}
                    className={cn(
                      "w-full text-left rounded-lg border px-3 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer",
                      checked
                        ? "bg-green-container/40 border-brand-green text-forest-green"
                        : "bg-pure-white border-light-outline-variant text-light-on-surface hover:border-brand-green",
                    )}
                  >
                    {checked ? (
                      <CheckSquare
                        className="w-4 h-4 text-brand-green shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        "font-body text-body-sm",
                        checked && "line-through opacity-85",
                      )}
                    >
                      {doc.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-pure-white hover:border-brand-green font-label text-label-sm text-forest-green transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isHindi ? "चेकलिस्ट प्रिंट / सेव करें" : "Print / Save Checklist"}
              </span>
            </button>
            <span className="font-body text-[11px] text-light-on-surface-variant">
              {isHindi
                ? "लोकेशन डेटा सर्वर पर सेव नहीं होता।"
                : "Location lookup is never saved."}
            </span>
          </div>

          <div className="rounded-lg bg-saffron-container/35 border border-saffron/60 p-3 flex items-start gap-2 text-xs text-light-on-surface">
            <ShieldAlert
              className="w-4 h-4 text-on-saffron-container shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              {isHindi
                ? "सरकारी योजनाओं में आवेदन के लिए किसी भी बिचौलिए को अतिरिक्त पैसे न दें। केवल आधिकारिक सीएससी/सरकारी पोर्टल शुल्क ही लागू होते हैं।"
                : "Never pay unauthorized agents extra fees. Only official government or fixed CSC service charges apply."}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
