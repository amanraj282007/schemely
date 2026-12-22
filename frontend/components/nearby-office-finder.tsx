"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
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
  PowerOff,
  Printer,
  RefreshCw,
  ShieldAlert,
  Square,
  X,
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
import { localizeDocumentName, localizeScheme } from "@/lib/i18n/schemes-hi";
import {
  buildGuidanceTip,
  DEFAULT_KYC_DOCUMENTS,
  getOfficeMeta,
  mapSchemeToOfficeType,
  OFFICE_OPTIONS,
} from "@/lib/office-types";
import { cn } from "@/lib/utils";

type Coords = { lat: number; lon: number };

type NearbyOfficeFinderProps = {
  scheme?: Detail;
  defaultOfficeType?: OfficeType;
};

export function NearbyOfficeFinder({
  scheme,
  defaultOfficeType,
}: NearbyOfficeFinderProps) {
  const { locale } = useI18n();
  const isHindi = locale === "hi";

  const localizedSchemeName = useMemo(() => {
    if (!scheme) return null;
    return localizeScheme(scheme, locale).name || scheme.name;
  }, [scheme, locale]);

  const recommendedType = useMemo(
    () => defaultOfficeType || mapSchemeToOfficeType(scheme),
    [defaultOfficeType, scheme],
  );

  const [officeType, setOfficeType] = useState<OfficeType>(recommendedType);
  const [liveCoords, setLiveCoords] = useState<Coords | null>(null);
  const [data, setData] = useState<NearbyOfficesResponse | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showDocsPopup, setShowDocsPopup] = useState(false);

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

  useEffect(() => {
    if (!showDocsPopup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDocsPopup(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showDocsPopup]);

  const fetchOfficesByCoords = useCallback(
    async (coords: Coords, chosenType: OfficeType, openPopupOnSuccess: boolean) => {
      setLoading(true);
      setErrorMsg(null);

      const params = new URLSearchParams({
        lat: coords.lat.toFixed(6),
        lon: coords.lon.toFixed(6),
        office_type: chosenType,
      });

      try {
        const res = await api<NearbyOfficesResponse>(
          `/offices/nearby?${params.toString()}`,
        );
        setData(res);
        setLiveCoords(coords);
        setSelectedPlace(res.places[0] ?? null);
        if (openPopupOnSuccess) {
          setShowDocsPopup(true);
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setErrorMsg(err.message);
        } else {
          setErrorMsg(
            isHindi
              ? "नज़दीकी सरकारी कार्यालय खोजने में समस्या आई। कृपया दोबारा प्रयास करें।"
              : "Could not load nearby government application offices right now. Please try again.",
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [isHindi],
  );

  const handleTurnOnLocation = () => {
    setErrorMsg(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg(
        isHindi
          ? "आपका ब्राउज़र लाइव लोकेशन सपोर्ट नहीं करता। कृपया लोकेशन सपोर्ट करने वाले ब्राउज़र से खोलें।"
          : "Your browser does not support GPS live location.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const coords: Coords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        void fetchOfficesByCoords(coords, officeType, true);
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setErrorMsg(
            isHindi
              ? "लोकेशन की अनुमति अस्वीकार की गई। नज़दीकी आवेदन केंद्र देखने के लिए ब्राउज़र में Location अनुमति 'Allow' करें।"
              : "Live location permission was denied. Allow location access in your browser bar and tap Turn On Live Location again.",
          );
        } else {
          setErrorMsg(
            isHindi
              ? "लाइव लोकेशन प्राप्त नहीं हो सकी। कृपया GPS चालू करें और दोबारा प्रयास करें।"
              : "Unable to read your live location. Please ensure GPS/location is turned on and try again.",
          );
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  };

  const handleTurnOffLocation = () => {
    setLiveCoords(null);
    setData(null);
    setSelectedPlace(null);
    setErrorMsg(null);
  };

  const handleOfficeTypeChange = (nextType: OfficeType) => {
    setOfficeType(nextType);
    if (liveCoords) {
      void fetchOfficesByCoords(liveCoords, nextType, false);
    }
  };

  const mapLat = selectedPlace?.lat ?? data?.center.lat ?? 20.5937;
  const mapLon = selectedPlace?.lon ?? data?.center.lon ?? 78.9629;
  const delta = selectedPlace ? 0.025 : 0.045;
  const bbox = `${(mapLon - delta).toFixed(5)},${(mapLat - delta).toFixed(5)},${(mapLon + delta).toFixed(5)},${(mapLat + delta).toFixed(5)}`;
  const osmEmbedUrl = data
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${mapLat.toFixed(6)},${mapLon.toFixed(6)}`
    : null;
  const osmFullUrl = data
    ? `https://www.openstreetmap.org/?mlat=${mapLat.toFixed(6)}&mlon=${mapLon.toFixed(6)}#map=15/${mapLat.toFixed(5)}/${mapLon.toFixed(5)}`
    : null;

  const currentMeta = getOfficeMeta(officeType);
  const guidanceText = buildGuidanceTip(scheme, officeType, isHindi);
  const popupOffice = selectedPlace || data?.places[0] || null;
  const popupPrimarySearch = data?.fallback_search_links[0] || null;

  return (
    <section
      id="nearby-office-finder"
      className="bg-pure-white rounded-xl border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg shadow-sm"
      aria-labelledby="nearby-office-heading"
    >
      {/* Header + Live Location Controls + Documents Popup Trigger */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-brand-green">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>
              {isHindi
                ? "ऑफलाइन आवेदन सहायता • लाइव लोकेशन द्वारा सरकारी केंद्र"
                : "Offline Application Help • Live Location Govt Office Finder"}
            </span>
          </div>
          <h2
            id="nearby-office-heading"
            className="font-headline text-headline-md text-forest-green"
          >
            {isHindi
              ? "नज़दीकी सरकारी आवेदन केंद्र व ज़रूरी दस्तावेज़"
              : "Nearest Physical Application Office & Required Documents"}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            {guidanceText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowDocsPopup(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-brand-green bg-green-container/40 text-forest-green hover:bg-green-container transition-colors font-label text-label-sm cursor-pointer"
          >
            <FileCheck2 className="w-4 h-4 text-brand-green" aria-hidden="true" />
            <span>
              {isHindi
                ? `ज़रूरी दस्तावेज़ (${documents.length})`
                : `Required Documents Popup (${documents.length})`}
            </span>
          </button>

          {!liveCoords ? (
            <button
              type="button"
              onClick={handleTurnOnLocation}
              disabled={locating || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-md shadow-xs disabled:opacity-60 cursor-pointer"
            >
              {locating || loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="w-4 h-4 text-saffron" aria-hidden="true" />
              )}
              <span>
                {locating
                  ? isHindi
                    ? "लोकेशन प्राप्त हो रही है..."
                    : "Getting Live Location..."
                  : isHindi
                    ? "लाइव लोकेशन चालू करें"
                    : "Turn On Live Location"}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleTurnOnLocation}
                disabled={locating || loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-sm disabled:opacity-60 cursor-pointer"
              >
                {locating || loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isHindi ? "लोकेशन रिफ्रेश" : "Refresh Live Location"}</span>
              </button>
              <button
                type="button"
                onClick={handleTurnOffLocation}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low hover:border-saffron text-light-on-surface font-label text-label-sm transition-colors cursor-pointer"
              >
                <PowerOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHindi ? "बंद करें" : "Turn Off"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Office Type Filter Pills (Strictly Application Offices only) */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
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

      {/* Main Split Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Live Location Offices + Map (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {!data && !loading && (
            <div className="rounded-xl border border-dashed border-light-outline bg-light-surface-container-low p-6 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-green-container text-on-green-container flex items-center justify-center">
                <LocateFixed className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-title text-title-md text-forest-green">
                  {isHindi
                    ? "नज़दीकी सरकारी कार्यालय देखने के लिए लाइव लोकेशन चालू करें"
                    : "Turn On Live Location to Find Nearby Govt Offices"}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {isHindi
                    ? `हम केवल वे कार्यालय दिखाते हैं जहाँ आप जाकर आवेदन कर सकते हैं (${currentMeta.labelHi}) — अस्पताल या अन्य गैर-आवेदन स्थान नहीं।`
                    : `We only show places where citizens physically submit or verify scheme applications (${currentMeta.label}) — never unrelated places like hospitals.`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleTurnOnLocation}
                disabled={locating}
                className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-sm cursor-pointer"
              >
                <LocateFixed className="w-4 h-4 text-saffron" aria-hidden="true" />
                <span>
                  {isHindi ? "लाइव लोकेशन चालू करें" : "Turn On Live Location Now"}
                </span>
              </button>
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
                  ? "आपकी लाइव लोकेशन के पास सरकारी आवेदन कार्यालय खोजे जा रहे हैं..."
                  : "Finding nearby government application centres & CSC offices..."}
              </p>
            </div>
          )}

          {data && !loading && (
            <>
              {/* Live Area bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
                <div className="inline-flex items-center gap-1.5 text-forest-green font-medium">
                  <MapPin
                    className="w-3.5 h-3.5 text-brand-green shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {isHindi ? "लाइव लोकेशन क्षेत्र:" : "Live Location Area:"}{" "}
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

              {/* Interactive Map Embed */}
              {osmEmbedUrl && (
                <div
                  className={cn(
                    "rounded-xl overflow-hidden border border-light-outline-variant bg-pure-white",
                    showDocsPopup && "invisible",
                  )}
                >
                  <iframe
                    src={osmEmbedUrl}
                    style={{ colorScheme: "light" }}
                    title={
                      isHindi
                        ? "नज़दीकी सरकारी आवेदन केंद्र नक्शा"
                        : "Nearby government application centres map"
                    }
                    className="w-full h-64 sm:h-72 border-0 bg-white"
                  />
                </div>
              )}

              {/* Places List */}
              {data.places.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs text-light-on-surface-variant px-1">
                    <span>
                      {isHindi
                        ? `${data.places.length} नज़दीकी आवेदन कार्यालय मिले (दूरी के अनुसार)`
                        : `${data.places.length} nearby govt application offices found`}
                    </span>
                    <span>
                      {isHindi
                        ? "दस्तावेज़ व नक्शे के लिए चुनें"
                        : "Tap card to inspect & view docs"}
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

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPlace(place);
                              setShowDocsPopup(true);
                            }}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-light-outline-variant bg-pure-white hover:border-brand-green text-forest-green font-label text-label-sm transition-colors cursor-pointer"
                          >
                            <FileCheck2 className="w-3.5 h-3.5 text-brand-green" aria-hidden="true" />
                            <span>{isHindi ? "दस्तावेज़" : "Docs Popup"}</span>
                          </button>

                          <a
                            href={place.directions_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green transition-colors font-label text-label-sm"
                          >
                            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isHindi ? "दिशा" : "Directions"}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2">
                  <p className="font-body text-body-sm text-forest-green font-medium">
                    {isHindi
                      ? "इस क्षेत्र के पास सीधे मैप किए गए कार्यालय उपलब्ध नहीं थे — नीचे दिए Google Maps लिंक पर क्लिक करके अपने सबसे नज़दीकी CSC / तहसील कार्यालय का तुरंत रास्ता देखें:"
                      : "Few local CSC or tehsil offices are mapped in OpenStreetMap right here — tap any button below to open your nearest verified centres on Google Maps:"}
                  </p>
                </div>
              )}

              {/* Direct Google Maps Government Office Search Links */}
              {data.fallback_search_links.length > 0 && (
                <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {isHindi
                      ? "अपनी लोकेशन के पास सीधे आवेदन केंद्र खोजें (Google Maps):"
                      : "Direct Govt Application Office Search Near Your Live Location:"}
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

        {/* Right: Interactive Documents to Carry Panel (5 cols) */}
        <div className="lg:col-span-5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2
                className="w-5 h-5 text-brand-green shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-forest-green">
                {isHindi
                  ? "आवेदन हेतु ज़रूरी दस्तावेज़"
                  : "Documents to Carry"}
              </h3>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-green-container text-on-green-container">
              {checkedCount} / {documents.length}{" "}
              {isHindi ? "तैयार" : "ready"}
            </span>
          </div>

          <p className="font-body text-body-xs text-light-on-surface-variant">
            {localizedSchemeName
              ? isHindi
                ? `${localizedSchemeName} के लिए सरकारी कार्यालय / सीएससी जाने से पहले तैयार दस्तावेज़ों पर टिक लगाएँ:`
                : `Required for ${localizedSchemeName} when applying physically (originals + 2 photocopies):`
              : isHindi
                ? "सरकारी आवेदन केंद्र जाने से पहले जो दस्तावेज़ आपके पास तैयार हैं, उन पर टिक लगाएँ:"
                : "Tick off documents ready before visiting the application office (originals + 2 photocopies):"}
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
                ? "लोकेशन सर्वर पर सेव नहीं होती।"
                : "Live location is never saved."}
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

      {/* Required Documents & Physical Office Summary Modal Popup */}
      {showDocsPopup && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="docs-popup-title"
          onClick={() => setShowDocsPopup(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-light-outline-variant bg-pure-white p-6 shadow-xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-brand-green">
                  {localizedSchemeName
                    ? isHindi
                      ? `योजना दस्तावेज़ मार्गदर्शिका • ${localizedSchemeName}`
                      : `Documents Needed • ${localizedSchemeName}`
                    : isHindi
                      ? "सरकारी आवेदन दस्तावेज़ मार्गदर्शिका"
                      : "Citizen Application Document Guide"}
                </span>
                <h3
                  id="docs-popup-title"
                  className="font-headline text-title-lg text-forest-green"
                >
                  {isHindi
                    ? "कार्यालय जाने से पहले ये दस्तावेज़ साथ रखें"
                    : "Carry These Documents When Visiting the Office"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDocsPopup(false)}
                aria-label={isHindi ? "पॉप-अप बंद करें" : "Close popup"}
                className="p-1.5 rounded-lg border border-light-outline-variant hover:border-brand-green text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Selected or nearest govt office notice inside popup */}
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-forest-green">
                <Building2 className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
                <span>
                  {popupOffice
                    ? isHindi
                      ? `चयनित आवेदन कार्यालय: ${popupOffice.name} (~${popupOffice.distance_km.toFixed(1)} km)`
                      : `Selected Application Office: ${popupOffice.name} (~${popupOffice.distance_km.toFixed(1)} km)`
                    : isHindi
                      ? `सुझाया गया केंद्र: ${currentMeta.labelHi}`
                      : `Recommended Place to Apply: ${currentMeta.label}`}
                </span>
              </div>
              {popupOffice?.address && (
                <p className="font-body text-xs text-light-on-surface-variant">
                  {popupOffice.address}
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {popupOffice ? (
                  <a
                    href={popupOffice.directions_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green text-xs font-label"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isHindi ? "Google Maps दिशा खोलें" : "Open Google Maps Directions"}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ) : popupPrimarySearch ? (
                  <a
                    href={popupPrimarySearch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green text-xs font-label"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{popupPrimarySearch.label}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDocsPopup(false);
                      handleTurnOnLocation();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green text-xs font-label cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5 text-saffron" aria-hidden="true" />
                    <span>
                      {isHindi ? "नज़दीकी केंद्र देखने हेतु लोकेशन चालू करें" : "Turn On Live Location to Find Office"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-light-on-surface-variant">
              <span>
                {isHindi
                  ? "मूल दस्तावेज़ + 2 फोटोकॉपी अवश्य ले जाएँ:"
                  : "Tick items you have packed (originals + 2 photocopies):"}
              </span>
              <span className="font-mono px-2 py-0.5 rounded-full bg-green-container text-on-green-container">
                {checkedCount} / {documents.length} {isHindi ? "तैयार" : "ready"}
              </span>
            </div>

            <ul className="flex flex-col gap-2">
              {documents.map((doc) => {
                const checked = Boolean(checkedDocs[doc.key]);
                return (
                  <li key={`modal-${doc.key}`}>
                    <button
                      type="button"
                      onClick={() => toggleDoc(doc.key)}
                      aria-pressed={checked}
                      className={cn(
                        "w-full text-left rounded-lg border px-3 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer",
                        checked
                          ? "bg-green-container/40 border-brand-green text-forest-green"
                          : "bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:border-brand-green",
                      )}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <Square className="w-4 h-4 text-light-on-surface-variant shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span className={cn("font-body text-body-sm", checked && "line-through opacity-85")}>
                        {doc.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="rounded-lg bg-saffron-container/35 border border-saffron/60 p-3 flex items-start gap-2 text-xs text-light-on-surface">
              <ShieldAlert className="w-4 h-4 text-on-saffron-container shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isHindi
                  ? "केवल आधिकारिक सरकारी / CSC शुल्क दें। किसी अनधिकृत एजेंट को अतिरिक्त पैसा न दें।"
                  : "Never pay unauthorized agents extra fees. Only official government or fixed CSC charges apply."}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low hover:border-brand-green font-label text-label-sm text-forest-green cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHindi ? "प्रिंट / सेव" : "Print / Save"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDocsPopup(false)}
                className="px-4 py-2 rounded-lg bg-forest-green text-light-on-primary hover:bg-brand-green font-label text-label-sm cursor-pointer"
              >
                {isHindi ? "समझ गया, कार्यालय देखें" : "Got It — View Offices"}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
