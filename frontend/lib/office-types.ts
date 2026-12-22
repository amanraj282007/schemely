import type { Detail, OfficeType } from "@/lib/api";

export type OfficeOptionMeta = {
  id: OfficeType;
  label: string;
  labelHi: string;
  shortDesc: string;
  shortDescHi: string;
};

export const OFFICE_OPTIONS: OfficeOptionMeta[] = [
  {
    id: "apply_office",
    label: "All Govt Application Offices",
    labelHi: "सभी सरकारी आवेदन केंद्र",
    shortDesc: "CSC / Jan Seva, Tehsil / Collectorate / Panchayat, Post & Bank desks",
    shortDescHi: "सीएससी, जन सेवा केंद्र, तहसील / पंचायत कार्यालय, डाकघर व बैंक",
  },
  {
    id: "csc",
    label: "CSC / Jan Seva Kendra",
    labelHi: "सीएससी / जन सेवा केंद्र",
    shortDesc: "Authorized Common Service Centres, e-Mitra & Digital Seva desks",
    shortDescHi: "अधिकृत कॉमन सर्विस सेंटर, ई-मित्र और ऑनलाइन आवेदन केंद्र",
  },
  {
    id: "govt_office",
    label: "Tehsil / Block / Collectorate",
    labelHi: "तहसील / ब्लॉक / पंचायत कार्यालय",
    shortDesc: "District Collectorate, Tehsil, BDO, Municipal & Gram Panchayat offices",
    shortDescHi: "कलेक्ट्रेट, तहसील, विकास खंड, नगर पालिका व ग्राम पंचायत कार्यालय",
  },
  {
    id: "post_bank",
    label: "India Post & Bank Branch",
    labelHi: "डाकघर और बैंक शाखा",
    shortDesc: "Post offices & bank branches for DBT, Aadhaar KYC, Mudra & pension",
    shortDescHi: "डीबीटी, आधार केवाईसी, मुद्रा लोन और पेंशन के लिए डाकघर व बैंक",
  },
];

export const DEFAULT_KYC_DOCUMENTS: string[] = [
  "Aadhaar Card (original + 2 photocopies)",
  "Mobile Number linked with Aadhaar (for OTP verification)",
  "Bank Passbook / IFSC Account Details (NPCI / DBT seeded)",
  "Passport-size Photograph (2 copies)",
  "Residence / Domicile & Income Proof (where applicable)",
];

const OFFICE_TYPE_LABELS: Record<OfficeType, OfficeOptionMeta> = Object.fromEntries(
  OFFICE_OPTIONS.map((opt) => [opt.id, opt]),
) as Record<OfficeType, OfficeOptionMeta>;

export function getOfficeMeta(officeType: OfficeType): OfficeOptionMeta {
  return OFFICE_TYPE_LABELS[officeType] || OFFICE_OPTIONS[0];
}

export function mapSchemeToOfficeType(scheme?: Pick<Detail, "id" | "category"> | null): OfficeType {
  if (!scheme) return "apply_office";
  const categoryId = (scheme.category?.id || "").toLowerCase();
  if (categoryId === "finance" || categoryId === "business") return "post_bank";
  if (categoryId === "housing" || categoryId === "senior" || categoryId === "disability") {
    return "govt_office";
  }
  return "csc";
}

export function buildGuidanceTip(
  scheme: Pick<Detail, "name" | "category"> | undefined,
  officeType: OfficeType,
  isHindi: boolean,
): string {
  const meta = getOfficeMeta(officeType);
  if (scheme) {
    return isHindi
      ? `${scheme.name} के लिए अपनी लाइव लोकेशन चालू करें — हम केवल नज़दीकी "${meta.labelHi}" दिखाएंगे और आवेदन के लिए ज़रूरी दस्तावेज़ों का पॉप-अप संदेश देंगे।`
      : `Turn on Live Location to see nearby ${meta.label} offices where you can physically apply for ${scheme.name}, along with a required documents popup.`;
  }
  return isHindi
    ? `अपनी लाइव लोकेशन चालू करें — हम आपके पास के केवल सरकारी आवेदन केंद्र (सीएससी, तहसील, पंचायत, डाकघर व बैंक) और ज़रूरी दस्तावेज़ सूची दिखाएंगे।`
    : `Turn on Live Location to find nearby physical government application offices (${meta.shortDesc}) — strictly excluding unrelated facilities.`;
}
