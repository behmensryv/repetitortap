import { createClient } from "@/lib/supabase/server";
import type { ReviewRecord, TutorProfileRecord } from "@/types/database";

export interface AdminTutorRow extends TutorProfileRecord {
  city_name_az: string | null;
}

export interface AdminReviewRow extends ReviewRecord {
  tutor_name: string;
  tutor_slug: string;
}

export interface AdminDashboardData {
  stats: {
    totalTutors: number;
    pendingTutors: number;
    approvedTutors: number;
    pendingReviews: number;
    approvedReviews: number;
    totalContactClicks: number;
  };
  tutors: AdminTutorRow[];
  reviews: AdminReviewRow[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      stats: {
        totalTutors: 0,
        pendingTutors: 0,
        approvedTutors: 0,
        pendingReviews: 0,
        approvedReviews: 0,
        totalContactClicks: 0,
      },
      tutors: [],
      reviews: [],
    };
  }

  const [tutorsRes, reviewsRes] = await Promise.all([
    supabase
      .from("tutor_profiles")
      .select("*, cities(name_az)")
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select("*, tutor_profiles(full_name, slug)")
      .order("created_at", { ascending: false }),
  ]);

  const rawTutors = (tutorsRes.data ?? []) as Array<
    TutorProfileRecord & { cities: { name_az?: string } | null }
  >;

  const tutors: AdminTutorRow[] = rawTutors
    .map((t) => ({
      ...t,
      avg_rating: Number(t.avg_rating ?? 0),
      min_price_azn: t.min_price_azn !== null ? Number(t.min_price_azn) : null,
      max_price_azn: t.max_price_azn !== null ? Number(t.max_price_azn) : null,
      city_name_az: t.cities?.name_az ?? null,
    }))
    .sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return 0;
    });

  const rawReviews = (reviewsRes.data ?? []) as Array<
    ReviewRecord & {
      tutor_profiles: { full_name?: string; slug?: string } | null;
    }
  >;

  const reviews: AdminReviewRow[] = rawReviews
    .map((r) => ({
      ...r,
      tutor_name: r.tutor_profiles?.full_name ?? "Repetitor",
      tutor_slug: r.tutor_profiles?.slug ?? "",
    }))
    .sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return 0;
    });

  const stats = {
    totalTutors: tutors.length,
    pendingTutors: tutors.filter((t) => t.status === "pending").length,
    approvedTutors: tutors.filter((t) => t.status === "approved").length,
    pendingReviews: reviews.filter((r) => r.status === "pending").length,
    approvedReviews: reviews.filter((r) => r.status === "approved").length,
    totalContactClicks: tutors.reduce(
      (acc, t) => acc + (t.contact_clicks ?? 0),
      0
    ),
  };

  return { stats, tutors, reviews };
}
