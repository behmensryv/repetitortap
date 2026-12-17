"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/queries/auth";
import { reviewSchema } from "@/lib/validators/schemas";

export interface ReviewActionState {
  error?: string;
  success?: string;
}

export async function submitReviewAction(
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const userCtx = await getCurrentUserContext();
  if (!userCtx) {
    return { error: "Rəy yazmaq üçün hesabınıza daxil olun." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase bağlantısı aktiv deyil." };
  }

  const parsed = reviewSchema.safeParse({
    tutorId: formData.get("tutorId"),
    tutorSlug: formData.get("tutorSlug"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Rəy məlumatlarını yoxlayın.",
    };
  }

  const { data: tutor } = await supabase
    .from("tutor_profiles")
    .select("id, user_id, status")
    .eq("id", parsed.data.tutorId)
    .maybeSingle();

  if (!tutor || tutor.status !== "approved") {
    return { error: "Repetitor profili tapılmadı." };
  }

  if (tutor.user_id === userCtx.userId) {
    return { error: "Öz profilinizə rəy yaza bilməzsiniz." };
  }

  const authorName =
    userCtx.profile?.full_name || userCtx.email?.split("@")[0] || "İstifadəçi";

  const { error } = await supabase.from("reviews").upsert(
    {
      tutor_id: parsed.data.tutorId,
      author_id: userCtx.userId,
      author_name: authorName,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      status: "pending",
    },
    { onConflict: "tutor_id,author_id" }
  );

  if (error) {
    return { error: "Rəy göndərilərkən xəta baş verdi." };
  }

  revalidatePath(`/repetitorlar/${parsed.data.tutorSlug}`);

  return {
    success:
      "Rəyiniz qəbul edildi! Moderator yoxlamasından sonra profil səhifəsində dərc olunacaq.",
  };
}
