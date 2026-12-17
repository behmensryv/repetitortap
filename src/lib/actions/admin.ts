"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserContext } from "@/lib/queries/auth";

const tutorModerationSchema = z.object({
  tutorId: z.string().uuid(),
  tutorSlug: z.string().optional(),
  status: z.enum(["approved", "rejected", "suspended"]),
  rejectionReason: z.string().trim().max(500).optional(),
});

const reviewModerationSchema = z.object({
  reviewId: z.string().uuid(),
  tutorSlug: z.string().optional(),
  action: z.enum(["approved", "rejected", "delete"]),
});

async function requireAdmin() {
  const userCtx = await getCurrentUserContext();
  if (!userCtx || userCtx.profile?.role !== "admin") {
    return null;
  }
  return userCtx;
}

export async function moderateTutorAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return;

  const supabase = await createClient();
  if (!supabase) return;

  const parsed = tutorModerationSchema.safeParse({
    tutorId: formData.get("tutorId"),
    tutorSlug: formData.get("tutorSlug") || undefined,
    status: formData.get("status"),
    rejectionReason: formData.get("rejectionReason") || undefined,
  });

  if (!parsed.success) return;

  const { tutorId, tutorSlug, status, rejectionReason } = parsed.data;

  await supabase
    .from("tutor_profiles")
    .update({
      status,
      rejection_reason:
        status === "rejected"
          ? rejectionReason || "Profil məlumatları tələblərə cavab vermir."
          : null,
      reviewed_by: admin.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", tutorId);

  revalidatePath("/admin");
  revalidatePath("/repetitorlar");
  revalidatePath("/dashboard");
  revalidatePath("/");
  if (tutorSlug) {
    revalidatePath(`/repetitorlar/${tutorSlug}`);
  }
}

export async function moderateReviewAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin) return;

  const supabase = await createClient();
  if (!supabase) return;

  const parsed = reviewModerationSchema.safeParse({
    reviewId: formData.get("reviewId"),
    tutorSlug: formData.get("tutorSlug") || undefined,
    action: formData.get("action"),
  });

  if (!parsed.success) return;

  const { reviewId, tutorSlug, action } = parsed.data;

  if (action === "delete") {
    await supabase.from("reviews").delete().eq("id", reviewId);
  } else {
    await supabase
      .from("reviews")
      .update({
        status: action,
        moderated_by: admin.userId,
        moderated_at: new Date().toISOString(),
      })
      .eq("id", reviewId);
  }

  revalidatePath("/admin");
  revalidatePath("/repetitorlar");
  if (tutorSlug) {
    revalidatePath(`/repetitorlar/${tutorSlug}`);
  }
}
