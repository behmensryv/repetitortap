import type { ReviewStatus, TeachingFormat, TutorStatus } from "@/types/database";

const AZ_CHAR_MAP: Record<string, string> = {
  ə: "e",
  Ə: "e",
  ı: "i",
  I: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ü: "u",
  Ü: "u",
  ğ: "g",
  Ğ: "g",
  ş: "s",
  Ş: "s",
  ç: "c",
  Ç: "c",
};

/**
 * Transliterates Azerbaijani characters cleanly into a URL-safe slug.
 */
export function slugifyAz(value: string): string {
  const transliterated = value
    .split("")
    .map((ch) => AZ_CHAR_MAP[ch] ?? ch)
    .join("");

  return transliterated
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

const VALID_AZ_PREFIXES = new Set([
  "10",
  "50",
  "51",
  "55",
  "60",
  "70",
  "77",
  "99",
  "12",
]);

export interface NormalizedAzPhone {
  e164: string;
  waDigits: string;
  display: string;
}

/**
 * Normalizes Azerbaijani mobile/landline phone numbers into E.164 and WhatsApp formats.
 * Accepts formats such as "+994 50 123 45 67", "0501234567", "50 123 45 67".
 */
export function normalizeAzPhone(raw: string): NormalizedAzPhone | null {
  const digitsOnly = raw.replace(/\D/g, "");
  let national = "";

  if (digitsOnly.startsWith("994") && digitsOnly.length === 12) {
    national = digitsOnly.slice(3);
  } else if (digitsOnly.startsWith("0") && digitsOnly.length === 10) {
    national = digitsOnly.slice(1);
  } else if (digitsOnly.length === 9) {
    national = digitsOnly;
  } else {
    return null;
  }

  const prefix = national.slice(0, 2);
  if (!VALID_AZ_PREFIXES.has(prefix)) {
    return null;
  }

  const waDigits = `994${national}`;
  const e164 = `+${waDigits}`;
  const display = `+994 ${national.slice(0, 2)} ${national.slice(2, 5)} ${national.slice(5, 7)} ${national.slice(7, 9)}`;

  return { e164, waDigits, display };
}

export function buildWhatsAppUrl(waDigits: string, tutorName: string): string {
  const cleanDigits = waDigits.replace(/\D/g, "");
  const message = `Salam, ${tutorName}! RepetitorTap platforması vasitəsilə sizinlə əlaqə saxlayıram. Dərslər barədə məlumat ala bilərəmmi?`;
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function formatAzn(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "Razılaşma ilə";
  }
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) {
    return "Razılaşma ilə";
  }
  const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2);
  return `${formatted} AZN`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export const TEACHING_FORMAT_LABELS: Record<TeachingFormat, string> = {
  online: "Onlayn",
  in_person_tutor: "Əyani (Müəllimin yanında)",
  in_person_student: "Əyani (Şagirdin evində)",
};

export const TEACHING_LANGUAGE_LABELS: Record<string, string> = {
  az: "Azərbaycan bölməsi",
  ru: "Rus bölməsi",
  en: "İngilis bölməsi",
};

export const TUTOR_STATUS_META: Record<
  TutorStatus,
  { label: string; className: string; description: string }
> = {
  pending: {
    label: "Yoxlanılır",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    description: "Profiliniz moderator tərəfindən yoxlanılır. Təsdiqləndikdən sonra axtarışda görünəcək.",
  },
  approved: {
    label: "Təsdiqlənib",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "Profiliniz aktivdir və tələbələr tərəfindən görünür.",
  },
  rejected: {
    label: "Rədd edilib",
    className: "bg-rose-50 text-rose-800 border-rose-200",
    description: "Profilinizdə düzəlişlər tələb olunur. Zəhmət olmasa səbəbi oxuyub yenidən göndərin.",
  },
  suspended: {
    label: "Dayandırılıb",
    className: "bg-slate-100 text-slate-700 border-slate-300",
    description: "Profiliniz müvəqqəti olaraq gizlədilib. Əlavə məlumat üçün dəstək ilə əlaqə saxlayın.",
  },
};

export const REVIEW_STATUS_META: Record<
  ReviewStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Gözləmədə",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  approved: {
    label: "Təsdiqlənib",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  rejected: {
    label: "Rədd edilib",
    className: "bg-rose-50 text-rose-800 border-rose-200",
  },
};
