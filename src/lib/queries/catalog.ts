import { createClient } from "@/lib/supabase/server";
import type {
  CatalogData,
  City,
  ClassLevel,
  District,
  MetroStation,
  Subject,
} from "@/types/database";

const FALLBACK_SUBJECTS: Subject[] = [
  { id: "sub-1", name_az: "Riyaziyyat", slug: "riyaziyyat", icon_name: "Calculator", sort_order: 1, is_active: true },
  { id: "sub-2", name_az: "İngilis dili", slug: "ingilis-dili", icon_name: "Languages", sort_order: 2, is_active: true },
  { id: "sub-3", name_az: "Azərbaycan dili", slug: "azerbaycan-dili", icon_name: "BookOpen", sort_order: 3, is_active: true },
  { id: "sub-4", name_az: "Fizika", slug: "fizika", icon_name: "Atom", sort_order: 4, is_active: true },
  { id: "sub-5", name_az: "Kimya", slug: "kimya", icon_name: "FlaskConical", sort_order: 5, is_active: true },
  { id: "sub-6", name_az: "Biologiya", slug: "biologiya", icon_name: "Dna", sort_order: 6, is_active: true },
  { id: "sub-7", name_az: "İnformatika", slug: "informatika", icon_name: "Laptop", sort_order: 7, is_active: true },
  { id: "sub-8", name_az: "Tarix", slug: "tarix", icon_name: "Landmark", sort_order: 8, is_active: true },
  { id: "sub-9", name_az: "Coğrafiya", slug: "cografiya", icon_name: "Globe", sort_order: 9, is_active: true },
  { id: "sub-10", name_az: "Ədəbiyyat", slug: "edebiyyat", icon_name: "Feather", sort_order: 10, is_active: true },
  { id: "sub-11", name_az: "Rus dili", slug: "rus-dili", icon_name: "MessageSquare", sort_order: 11, is_active: true },
  { id: "sub-12", name_az: "İbtidai sinif", slug: "ibtidai-sinif", icon_name: "Backpack", sort_order: 12, is_active: true },
];

const FALLBACK_CITIES: City[] = [
  { id: "city-baki", name_az: "Bakı", slug: "baki", sort_order: 1 },
  { id: "city-sumqayit", name_az: "Sumqayıt", slug: "sumqayit", sort_order: 2 },
  { id: "city-xirdalan", name_az: "Xırdalan", slug: "xirdalan", sort_order: 3 },
  { id: "city-gence", name_az: "Gəncə", slug: "gence", sort_order: 4 },
];

const FALLBACK_DISTRICTS: District[] = [
  { id: "dist-1", city_id: "city-baki", name_az: "Yasamal", slug: "yasamal", sort_order: 1 },
  { id: "dist-2", city_id: "city-baki", name_az: "Nərimanov", slug: "nerimanov", sort_order: 2 },
  { id: "dist-3", city_id: "city-baki", name_az: "Nəsimi", slug: "nesimi", sort_order: 3 },
  { id: "dist-4", city_id: "city-baki", name_az: "Səbail", slug: "sebail", sort_order: 4 },
  { id: "dist-5", city_id: "city-baki", name_az: "Xətai", slug: "xetai", sort_order: 5 },
  { id: "dist-6", city_id: "city-baki", name_az: "Binəqədi", slug: "bineqedi", sort_order: 6 },
  { id: "dist-7", city_id: "city-baki", name_az: "Nizami", slug: "nizami", sort_order: 7 },
];

const FALLBACK_METROS: MetroStation[] = [
  { id: "met-1", city_id: "city-baki", name_az: "28 May", slug: "28-may", line_color: "red", sort_order: 1 },
  { id: "met-2", city_id: "city-baki", name_az: "Gənclik", slug: "genclik", line_color: "red", sort_order: 2 },
  { id: "met-3", city_id: "city-baki", name_az: "Nəriman Nərimanov", slug: "neriman-nerimanov", line_color: "red", sort_order: 3 },
  { id: "met-4", city_id: "city-baki", name_az: "Elmlər Akademiyası", slug: "elmler-akademiyasi", line_color: "green", sort_order: 4 },
  { id: "met-5", city_id: "city-baki", name_az: "İnşaatçılar", slug: "insaatcilar", line_color: "green", sort_order: 5 },
  { id: "met-6", city_id: "city-baki", name_az: "Nizami", slug: "metro-nizami", line_color: "green", sort_order: 6 },
  { id: "met-7", city_id: "city-baki", name_az: "Əhmədli", slug: "ehmedli", line_color: "red", sort_order: 7 },
];

const FALLBACK_CLASS_LEVELS: ClassLevel[] = [
  { id: "lvl-1", name_az: "İbtidai sinif (1–4-cü sinif)", slug: "ibtidai-sinif", sort_order: 1 },
  { id: "lvl-2", name_az: "Orta məktəb (5–9-cu sinif)", slug: "5-9-cu-sinif", sort_order: 2 },
  { id: "lvl-3", name_az: "Abituriyent (10–11-ci sinif / DİM)", slug: "abituriyent", sort_order: 3 },
  { id: "lvl-4", name_az: "Tələbə / Magistratura", slug: "magistratura", sort_order: 4 },
  { id: "lvl-5", name_az: "Böyüklər üçün", slug: "boyukler", sort_order: 5 },
];

export async function getCatalogData(): Promise<CatalogData> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      subjects: FALLBACK_SUBJECTS,
      cities: FALLBACK_CITIES,
      districts: FALLBACK_DISTRICTS,
      metros: FALLBACK_METROS,
      classLevels: FALLBACK_CLASS_LEVELS,
    };
  }

  const [subjectsRes, citiesRes, districtsRes, metrosRes, levelsRes] =
    await Promise.all([
      supabase
        .from("subjects")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase.from("cities").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("districts")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("metro_stations")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("class_levels")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

  return {
    subjects:
      subjectsRes.data && subjectsRes.data.length > 0
        ? (subjectsRes.data as Subject[])
        : FALLBACK_SUBJECTS,
    cities:
      citiesRes.data && citiesRes.data.length > 0
        ? (citiesRes.data as City[])
        : FALLBACK_CITIES,
    districts:
      districtsRes.data && districtsRes.data.length > 0
        ? (districtsRes.data as District[])
        : FALLBACK_DISTRICTS,
    metros:
      metrosRes.data && metrosRes.data.length > 0
        ? (metrosRes.data as MetroStation[])
        : FALLBACK_METROS,
    classLevels:
      levelsRes.data && levelsRes.data.length > 0
        ? (levelsRes.data as ClassLevel[])
        : FALLBACK_CLASS_LEVELS,
  };
}
