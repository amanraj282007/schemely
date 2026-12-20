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
    id: "csc",
    label: "CSC / Jan Seva Kendra",
    labelHi: "सीएससी / जन सेवा केंद्र",
    shortDesc: "Common Service Centres, e-Mitra & citizen facilitation desks",
    shortDescHi: "कॉमन सर्विस सेंटर, ई-मित्र और ऑनलाइन आवेदन सहायता केंद्र",
  },
  {
    id: "post_bank",
    label: "Post Office & Bank",
    labelHi: "डाकघर और बैंक शाखा",
    shortDesc: "India Post & scheduled bank branches for DBT, Mudra & pension",
    shortDescHi: "डीबीटी, मुद्रा लोन, पेंशन और केवाईसी के लिए डाकघर व बैंक",
  },
  {
    id: "municipal_panchayat",
    label: "Tehsil / Block / Panchayat",
    labelHi: "तहसील / ब्लॉक / पंचायत कार्यालय",
    shortDesc: "Local revenue, tehsil, block & municipal citizen offices",
    shortDescHi: "स्थानीय तहसील, विकास खंड, नगर पालिका और ग्राम पंचायत कार्यालय",
  },
  {
    id: "health",
    label: "Govt Hospital / Kendra",
    labelHi: "सरकारी अस्पताल / स्वास्थ्य केंद्र",
    shortDesc: "Primary health centres, district hospitals & Ayushman desks",
    shortDescHi: "प्राथमिक स्वास्थ्य केंद्र, जिला अस्पताल और आयुष्मान सहायता डेस्क",
  },
  {
    id: "agriculture",
    label: "Agri / Kisan Kendra",
    labelHi: "कृषि / किसान सहायता केंद्र",
    shortDesc: "Krishi centres, KVK & rural cooperative facilitation points",
    shortDescHi: "कृषि विज्ञान केंद्र और किसान सहायता सेवा केंद्र",
  },
  {
    id: "all",
    label: "All Public Centres",
    labelHi: "सभी सरकारी सहायता केंद्र",
    shortDesc: "CSC, Post Offices, Banks, Health & Local Govt Offices",
    shortDescHi: "सीएससी, डाकघर, बैंक, स्वास्थ्य और स्थानीय सरकारी कार्यालय",
  },
];

export const DEFAULT_KYC_DOCUMENTS: string[] = [
  "Aadhaar Card (original + photocopy)",
  "Mobile Number linked with Aadhaar (for OTP)",
  "Bank Passbook / IFSC Account Details (DBT)",
  "Passport-size Photograph (2 copies)",
  "Residence / Domicile Proof (Ration Card / Electricity Bill)",
];

const OFFICE_TYPE_LABELS: Record<OfficeType, OfficeOptionMeta> = Object.fromEntries(
  OFFICE_OPTIONS.map((opt) => [opt.id, opt]),
) as Record<OfficeType, OfficeOptionMeta>;

export function getOfficeMeta(officeType: OfficeType): OfficeOptionMeta {
  return OFFICE_TYPE_LABELS[officeType] || OFFICE_OPTIONS[0];
}

export function mapSchemeToOfficeType(scheme?: Pick<Detail, "id" | "category"> | null): OfficeType {
  if (!scheme) return "csc";
  const categoryId = (scheme.category?.id || "").toLowerCase();
  const schemeId = (scheme.id || "").toLowerCase();

  if (schemeId.includes("kisan") || schemeId.includes("fasal")) {
    return categoryId === "agriculture" ? "agriculture" : "csc";
  }
  if (categoryId === "health") return "health";
  if (categoryId === "finance" || categoryId === "business") return "post_bank";
  if (categoryId === "agriculture") return "agriculture";
  if (categoryId === "housing" || categoryId === "senior" || categoryId === "disability") {
    return "municipal_panchayat";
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
      ? `${scheme.name} के लिए आप नज़दीकी "${meta.labelHi}" पर जा सकते हैं। जाने से पहले नीचे दिए गए दस्तावेज़ चेकलिस्ट की मूल प्रति और फोटोकॉपी साथ रखें।`
      : `For ${scheme.name}, visit a nearby ${meta.label} (${meta.shortDesc}). Carry both originals and photocopies from the document checklist below.`;
  }
  return isHindi
    ? `अपना लाइव स्थान साझा करें या 6 अंकों का पिन कोड / शहर दर्ज करें — हम आपके पास के ${meta.labelHi} और ज़रूरी दस्तावेज़ सूची दिखाएंगे।`
    : `Share your live location or enter a 6-digit PIN code or town to find nearby ${meta.label} offices along with your checklist of documents to carry.`;
}
