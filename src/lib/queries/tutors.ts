import { createClient } from "@/lib/supabase/server";
import type {
  City,
  District,
  MetroStation,
  ReviewRecord,
  TeachingFormat,
  TutorCardItem,
  TutorDetail,
  TutorOfferingView,
  TutorProfileRecord,
} from "@/types/database";

export interface TutorSearchFilters {
  query?: string;
  subject?: string;
  city?: string;
  district?: string;
  metro?: string;
  format?: TeachingFormat | "";
  classLevel?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "rating_desc" | "price_asc" | "price_desc" | "experience_desc" | "newest";
  page?: number;
  pageSize?: number;
}

export interface TutorSearchResponse {
  tutors: TutorCardItem[];
  totalCount: number;
  page: number;
  pageSize: number;
}

async function enrichTutorCards(
  tutors: TutorCardItem[]
): Promise<TutorCardItem[]> {
  if (tutors.length === 0) return [];
  const supabase = await createClient();
  if (!supabase) return tutors;

  const tutorIds = tutors.map((t) => t.id);

  const [offeringsRes, metrosRes] = await Promise.all([
    supabase
      .from("tutor_offerings")
      .select("tutor_id, subjects(name_az)")
      .in("tutor_id", tutorIds),
    supabase
      .from("tutor_metros")
      .select("tutor_id, metro_stations(name_az)")
      .in("tutor_id", tutorIds),
  ]);

  const subjectMap = new Map<string, Set<string>>();
  for (const row of offeringsRes.data ?? []) {
    const tid = row.tutor_id as string;
    const subj = (row.subjects as unknown as { name_az?: string } | null)?.name_az;
    if (!subj) continue;
    if (!subjectMap.has(tid)) subjectMap.set(tid, new Set());
    subjectMap.get(tid)!.add(subj);
  }

  const metroMap = new Map<string, Set<string>>();
  for (const row of metrosRes.data ?? []) {
    const tid = row.tutor_id as string;
    const metro = (row.metro_stations as unknown as { name_az?: string } | null)?.name_az;
    if (!metro) continue;
    if (!metroMap.has(tid)) metroMap.set(tid, new Set());
    metroMap.get(tid)!.add(metro);
  }

  return tutors.map((tutor) => ({
    ...tutor,
    subjects: Array.from(subjectMap.get(tutor.id) ?? []),
    metros: Array.from(metroMap.get(tutor.id) ?? []),
  }));
}

export async function searchApprovedTutors(
  filters: TutorSearchFilters
): Promise<TutorSearchResponse> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, filters.pageSize ?? 12));

  const supabase = await createClient();
  if (!supabase) {
    return { tutors: [], totalCount: 0, page, pageSize };
  }

  const { data, error } = await supabase.rpc("search_tutors", {
    p_query: filters.query || null,
    p_subject_slug: filters.subject || null,
    p_city_slug: filters.city || null,
    p_district_slug: filters.district || null,
    p_metro_slug: filters.metro || null,
    p_format: filters.format || null,
    p_class_level_slug: filters.classLevel || null,
    p_min_price: filters.minPrice ?? null,
    p_max_price: filters.maxPrice ?? null,
    p_sort: filters.sort || "rating_desc",
    p_page: page,
    p_page_size: pageSize,
  });

  if (error || !data) {
    return { tutors: [], totalCount: 0, page, pageSize };
  }

  const rawItems = (data as TutorCardItem[]).map((item) => ({
    ...item,
    min_price_azn: item.min_price_azn !== null ? Number(item.min_price_azn) : null,
    max_price_azn: item.max_price_azn !== null ? Number(item.max_price_azn) : null,
    avg_rating: Number(item.avg_rating ?? 0),
    total_count: Number(item.total_count ?? 0),
  }));

  const totalCount = rawItems[0]?.total_count ?? 0;
  const enriched = await enrichTutorCards(rawItems);

  return {
    tutors: enriched,
    totalCount,
    page,
    pageSize,
  };
}

export async function getFeaturedTutors(limit = 6): Promise<TutorCardItem[]> {
  const result = await searchApprovedTutors({
    sort: "rating_desc",
    page: 1,
    pageSize: limit,
  });
  return result.tutors;
}

export async function getTutorBySlug(
  slug: string,
  viewerUserId?: string | null
): Promise<{
  tutor: TutorDetail | null;
  reviews: ReviewRecord[];
  myReview: ReviewRecord | null;
}> {
  const supabase = await createClient();
  if (!supabase) {
    return { tutor: null, reviews: [], myReview: null };
  }

  const { data: profileRow, error } = await supabase
    .from("tutor_profiles")
    .select("*, cities(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !profileRow) {
    return { tutor: null, reviews: [], myReview: null };
  }

  const [offeringsRes, districtsRes, metrosRes, reviewsRes] = await Promise.all([
    supabase
      .from("tutor_offerings")
      .select(
        "id, price_azn, lesson_duration_min, subjects(id, name_az, slug), class_levels(id, name_az, slug)"
      )
      .eq("tutor_id", profileRow.id),
    supabase
      .from("tutor_districts")
      .select("districts(*)")
      .eq("tutor_id", profileRow.id),
    supabase
      .from("tutor_metros")
      .select("metro_stations(*)")
      .eq("tutor_id", profileRow.id),
    supabase
      .from("reviews")
      .select("*")
      .eq("tutor_id", profileRow.id)
      .order("created_at", { ascending: false }),
  ]);

  const offerings: TutorOfferingView[] = (offeringsRes.data ?? [])
    .map((row) => {
      const subj = row.subjects as unknown as {
        id: string;
        name_az: string;
        slug: string;
      } | null;
      const lvl = row.class_levels as unknown as {
        id: string;
        name_az: string;
        slug: string;
      } | null;
      if (!subj || !lvl) return null;
      return {
        id: row.id as string,
        subject_id: subj.id,
        subject_name_az: subj.name_az,
        subject_slug: subj.slug,
        class_level_id: lvl.id,
        class_level_name_az: lvl.name_az,
        class_level_slug: lvl.slug,
        price_azn: Number(row.price_azn),
        lesson_duration_min: Number(row.lesson_duration_min),
      };
    })
    .filter((item): item is TutorOfferingView => item !== null);

  const districts: District[] = (districtsRes.data ?? [])
    .map((r) => r.districts as unknown as District | null)
    .filter((d): d is District => d !== null);

  const metros: MetroStation[] = (metrosRes.data ?? [])
    .map((r) => r.metro_stations as unknown as MetroStation | null)
    .filter((m): m is MetroStation => m !== null);

  const allReviews = (reviewsRes.data ?? []) as ReviewRecord[];
  const approvedReviews = allReviews.filter((r) => r.status === "approved");
  const myReview = viewerUserId
    ? allReviews.find((r) => r.author_id === viewerUserId) ?? null
    : null;

  const tutor: TutorDetail = {
    ...(profileRow as unknown as TutorProfileRecord),
    avg_rating: Number(profileRow.avg_rating ?? 0),
    min_price_azn:
      profileRow.min_price_azn !== null ? Number(profileRow.min_price_azn) : null,
    max_price_azn:
      profileRow.max_price_azn !== null ? Number(profileRow.max_price_azn) : null,
    city: (profileRow.cities as unknown as City | null) ?? null,
    offerings,
    districts,
    metros,
  };

  return { tutor, reviews: approvedReviews, myReview };
}

export interface MyTutorDashboardData {
  profile: TutorProfileRecord | null;
  offerings: {
    subjectId: string;
    classLevelId: string;
    priceAzn: number;
    lessonDurationMin: number;
  }[];
  districtIds: string[];
  metroIds: string[];
  reviews: ReviewRecord[];
}

export async function getMyTutorDashboardData(
  userId: string
): Promise<MyTutorDashboardData> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      profile: null,
      offerings: [],
      districtIds: [],
      metroIds: [],
      reviews: [],
    };
  }

  const { data: tutorProfile } = await supabase
    .from("tutor_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (!tutorProfile) {
    return {
      profile: null,
      offerings: [],
      districtIds: [],
      metroIds: [],
      reviews: [],
    };
  }

  const [offeringsRes, districtsRes, metrosRes, reviewsRes] = await Promise.all([
    supabase
      .from("tutor_offerings")
      .select("subject_id, class_level_id, price_azn, lesson_duration_min")
      .eq("tutor_id", tutorProfile.id),
    supabase
      .from("tutor_districts")
      .select("district_id")
      .eq("tutor_id", tutorProfile.id),
    supabase
      .from("tutor_metros")
      .select("metro_station_id")
      .eq("tutor_id", tutorProfile.id),
    supabase
      .from("reviews")
      .select("*")
      .eq("tutor_id", tutorProfile.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return {
    profile: tutorProfile as TutorProfileRecord,
    offerings: (offeringsRes.data ?? []).map((o) => ({
      subjectId: o.subject_id as string,
      classLevelId: o.class_level_id as string,
      priceAzn: Number(o.price_azn),
      lessonDurationMin: Number(o.lesson_duration_min),
    })),
    districtIds: (districtsRes.data ?? []).map((d) => d.district_id as string),
    metroIds: (metrosRes.data ?? []).map((m) => m.metro_station_id as string),
    reviews: (reviewsRes.data ?? []) as ReviewRecord[],
  };
}
