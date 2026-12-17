import { z } from "zod";
import { normalizeAzPhone } from "@/lib/utils/azerbaijan";

export const loginSchema = z.object({
  email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin"),
  password: z.string().min(6, "Şifrə ən azı 6 simvol olmalıdır"),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Ad və soyad ən azı 3 simvol olmalıdır")
    .max(100, "Ad və soyad 100 simvoldan uzun olmamalıdır"),
  email: z.string().trim().email("Düzgün e-poçt ünvanı daxil edin"),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || normalizeAzPhone(val) !== null,
      "Düzgün Azərbaycan telefon nömrəsi daxil edin (məs: +994 50 123 45 67)"
    ),
  password: z.string().min(6, "Şifrə ən azı 6 simvol olmalıdır"),
  role: z.enum(["student_parent", "tutor"], {
    message: "İstifadəçi rolunu seçin",
  }),
});

export const offeringItemSchema = z.object({
  subjectId: z.string().uuid("Fənn seçin"),
  classLevelId: z.string().uuid("Sinif / səviyyə seçin"),
  priceAzn: z.coerce
    .number()
    .positive("Qiymət 0-dan böyük olmalıdır")
    .max(5000, "Qiymət 5000 AZN-dən çox olmamalıdır"),
  lessonDurationMin: z.coerce
    .number()
    .refine((v) => [45, 60, 90, 120].includes(v), "Dərs müddəti 45, 60, 90 və ya 120 dəqiqə olmalıdır"),
});

export const tutorProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Ad və soyad ən azı 3 simvol olmalıdır")
    .max(100, "Ad və soyad çox uzundur"),
  headline: z
    .string()
    .trim()
    .min(10, "Başlıq ən azı 10 simvol olmalıdır")
    .max(140, "Başlıq 140 simvoldan uzun olmamalıdır"),
  bio: z
    .string()
    .trim()
    .min(30, "Haqqınızda bölməsi ən azı 30 simvol olmalıdır")
    .max(2500, "Haqqınızda bölməsi 2500 simvoldan uzun olmamalıdır"),
  education: z
    .string()
    .trim()
    .min(5, "Təhsil məlumatı daxil edin")
    .max(300, "Təhsil məlumatı 300 simvoldan uzun olmamalıdır"),
  experienceYears: z.coerce
    .number()
    .int("Tam ədəd daxil edin")
    .min(0, "Təcrübə mənfi ola bilməz")
    .max(70, "Düzgün təcrübə ili daxil edin"),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (v) => normalizeAzPhone(v) !== null,
      "Düzgün Azərbaycan telefon nömrəsi daxil edin (məs: 050 123 45 67)"
    ),
  whatsappNumber: z
    .string()
    .trim()
    .refine(
      (v) => normalizeAzPhone(v) !== null,
      "Düzgün WhatsApp nömrəsi daxil edin (məs: 050 123 45 67)"
    ),
  cityId: z.string().uuid("Şəhər seçin"),
  avatarUrl: z.string().url().nullable().optional(),
  teachingFormats: z
    .array(z.enum(["online", "in_person_tutor", "in_person_student"]))
    .min(1, "Ən azı bir dərs formatı seçin"),
  teachingLanguages: z
    .array(z.enum(["az", "ru", "en"]))
    .min(1, "Ən azı bir tədris dili seçin"),
  districtIds: z.array(z.string().uuid()),
  metroIds: z.array(z.string().uuid()),
  offerings: z
    .array(offeringItemSchema)
    .min(1, "Ən azı bir fənn və qiymət əlavə edin")
    .max(25, "Maksimum 25 fənn əlavə edə bilərsiniz"),
});

export const reviewSchema = z.object({
  tutorId: z.string().uuid(),
  tutorSlug: z.string().min(1),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Minimum 1 ulduz seçin")
    .max(5, "Maksimum 5 ulduz seçin"),
  comment: z
    .string()
    .trim()
    .min(10, "Rəy ən azı 10 simvol olmalıdır")
    .max(1000, "Rəy 1000 simvoldan uzun olmamalıdır"),
});
