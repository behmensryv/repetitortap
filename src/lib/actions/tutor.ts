"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/queries/auth";
import { normalizeAzPhone, slugifyAz } from "@/lib/utils/azerbaijan";
import { tutorProfileSchema } from "@/lib/validators/schemas";

export interface SaveTutorState {
  error?: string;
  success?: string;
}

export async function saveTutorProfileAction(
  _prevState: SaveTutorState,
  formData: FormData
): Promise<SaveTutorState> {
  const userCtx = await getCurrentUserContext();
  if (!userCtx) {
    return { error: "Davam etmək üçün hesabınıza daxil olun." };
  }

  const role = userCtx.profile?.role;
  if (role !== "tutor" && role !== "admin") {
    return { error: "Yalnız repetitor hesabları profil yarada bilər." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase bağlantısı aktiv deyil." };
  }

  let parsedOfferings: unknown = [];
  try {
    parsedOfferings = JSON.parse(String(formData.get("offeringsJson") ?? "[]"));
  } catch {
    return { error: "Fənn və qiymət məlumatları düzgün formatda deyil." };
  }

  const rawPayload = {
    fullName: formData.get("fullName"),
    headline: formData.get("headline"),
    bio: formData.get("bio"),
    education: formData.get("education"),
    experienceYears: formData.get("experienceYears"),
    phoneNumber: formData.get("phoneNumber"),
    whatsappNumber: formData.get("whatsappNumber"),
    cityId: formData.get("cityId"),
    avatarUrl: formData.get("avatarUrl") || null,
    teachingFormats: formData.getAll("teachingFormats"),
    teachingLanguages: formData.getAll("teachingLanguages"),
    districtIds: formData.getAll("districtIds"),
    metroIds: formData.getAll("metroIds"),
    offerings: parsedOfferings,
  };

  const validated = tutorProfileSchema.safeParse(rawPayload);
  if (!validated.success) {
    return {
      error:
        validated.error.issues[0]?.message ??
        "Zəhmət olmasa bütün tələb olunan sahələri düzgün doldurun.",
    };
  }

  const data = validated.data;
  const phoneNorm = normalizeAzPhone(data.phoneNumber);
  const waNorm = normalizeAzPhone(data.whatsappNumber);
  if (!phoneNorm || !waNorm) {
    return { error: "Telefon və ya WhatsApp nömrəsi düzgün deyil." };
  }

  // Deduplicate offerings by subjectId + classLevelId
  const uniqueOfferingMap = new Map<
    string,
    {
      subjectId: string;
      classLevelId: string;
      priceAzn: number;
      lessonDurationMin: number;
    }
  >();
  for (const item of data.offerings) {
    uniqueOfferingMap.set(`${item.subjectId}:${item.classLevelId}`, item);
  }
  const uniqueOfferings = Array.from(uniqueOfferingMap.values());

  // Check if profile already exists
  const { data: existing } = await supabase
    .from("tutor_profiles")
    .select("id, slug, status")
    .eq("user_id", userCtx.userId)
    .maybeSingle();

  let tutorId: string;
  let tutorSlug = existing?.slug as string | undefined;

  if (!existing) {
    const baseSlug = slugifyAz(data.fullName) || "repetitor";
    const uniqueSuffix = userCtx.userId.slice(0, 6);
    tutorSlug = `${baseSlug}-${uniqueSuffix}`;

    const { data: inserted, error: insertError } = await supabase
      .from("tutor_profiles")
      .insert({
        user_id: userCtx.userId,
        slug: tutorSlug,
        full_name: data.fullName,
        headline: data.headline,
        bio: data.bio,
        education: data.education,
        experience_years: data.experienceYears,
        avatar_url: data.avatarUrl ?? null,
        phone_number: phoneNorm.e164,
        whatsapp_number: waNorm.waDigits,
        city_id: data.cityId,
        teaching_formats: data.teachingFormats,
        teaching_languages: data.teachingLanguages,
        status: "pending",
      })
      .select("id, slug")
      .single();

    if (insertError || !inserted) {
      return { error: "Profil yaradılarkən xəta baş verdi." };
    }
    tutorId = inserted.id;
    tutorSlug = inserted.slug;
  } else {
    tutorId = existing.id;
    const nextStatus =
      existing.status === "rejected" ? "pending" : existing.status;

    const { error: updateError } = await supabase
      .from("tutor_profiles")
      .update({
        full_name: data.fullName,
        headline: data.headline,
        bio: data.bio,
        education: data.education,
        experience_years: data.experienceYears,
        avatar_url: data.avatarUrl ?? null,
        phone_number: phoneNorm.e164,
        whatsapp_number: waNorm.waDigits,
        city_id: data.cityId,
        teaching_formats: data.teachingFormats,
        teaching_languages: data.teachingLanguages,
        status: nextStatus,
        ...(existing.status === "rejected" ? { rejection_reason: null } : {}),
      })
      .eq("id", tutorId);

    if (updateError) {
      return { error: "Profil yenilənərkən xəta baş verdi." };
    }
  }

  // Sync offerings
  await supabase.from("tutor_offerings").delete().eq("tutor_id", tutorId);
  const { error: offError } = await supabase.from("tutor_offerings").insert(
    uniqueOfferings.map((o) => ({
      tutor_id: tutorId,
      subject_id: o.subjectId,
      class_level_id: o.classLevelId,
      price_azn: o.priceAzn,
      lesson_duration_min: o.lessonDurationMin,
    }))
  );
  if (offError) {
    return { error: "Fənn və qiymət məlumatları saxlanıla bilmədi." };
  }

  // Sync districts
  await supabase.from("tutor_districts").delete().eq("tutor_id", tutorId);
  if (data.districtIds.length > 0) {
    await supabase.from("tutor_districts").insert(
      data.districtIds.map((districtId) => ({
        tutor_id: tutorId,
        district_id: districtId,
      }))
    );
  }

  // Sync metros
  await supabase.from("tutor_metros").delete().eq("tutor_id", tutorId);
  if (data.metroIds.length > 0) {
    await supabase.from("tutor_metros").insert(
      data.metroIds.map((metroId) => ({
        tutor_id: tutorId,
        metro_station_id: metroId,
      }))
    );
  }

  // Keep profiles.full_name synced
  await supabase
    .from("profiles")
    .update({ full_name: data.fullName, phone: phoneNorm.e164 })
    .eq("id", userCtx.userId);

  revalidatePath("/dashboard");
  revalidatePath("/repetitorlar");
  if (tutorSlug) {
    revalidatePath(`/repetitorlar/${tutorSlug}`);
  }

  return {
    success:
      existing?.status === "approved"
        ? "Profiliniz uğurla yeniləndi!"
        : "Profiliniz yadda saxlanıldı və moderasiya üçün göndərildi.",
  };
}
