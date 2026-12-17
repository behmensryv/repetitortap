export type UserRole = "student_parent" | "tutor" | "admin";
export type TutorStatus = "pending" | "approved" | "rejected" | "suspended";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type TeachingFormat = "online" | "in_person_tutor" | "in_person_student";
export type ContactChannel = "whatsapp" | "phone";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  name_az: string;
  slug: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
}

export interface City {
  id: string;
  name_az: string;
  slug: string;
  sort_order: number;
}

export interface District {
  id: string;
  city_id: string;
  name_az: string;
  slug: string;
  sort_order: number;
}

export interface MetroStation {
  id: string;
  city_id: string;
  name_az: string;
  slug: string;
  line_color: string;
  sort_order: number;
}

export interface ClassLevel {
  id: string;
  name_az: string;
  slug: string;
  sort_order: number;
}

export interface TutorOfferingView {
  id: string;
  subject_id: string;
  subject_name_az: string;
  subject_slug: string;
  class_level_id: string;
  class_level_name_az: string;
  class_level_slug: string;
  price_azn: number;
  lesson_duration_min: number;
}

export interface TutorProfileRecord {
  id: string;
  user_id: string;
  slug: string;
  full_name: string;
  headline: string;
  bio: string;
  education: string;
  experience_years: number;
  avatar_url: string | null;
  phone_number: string;
  whatsapp_number: string;
  city_id: string | null;
  teaching_formats: TeachingFormat[];
  teaching_languages: string[];
  min_price_azn: number | null;
  max_price_azn: number | null;
  avg_rating: number;
  review_count: number;
  contact_clicks: number;
  status: TutorStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TutorCardItem {
  id: string;
  slug: string;
  full_name: string;
  headline: string;
  bio: string;
  education: string;
  experience_years: number;
  avatar_url: string | null;
  city_name_az: string | null;
  teaching_formats: TeachingFormat[];
  teaching_languages: string[];
  min_price_azn: number | null;
  max_price_azn: number | null;
  avg_rating: number;
  review_count: number;
  total_count: number;
  subjects?: string[];
  metros?: string[];
}

export interface TutorDetail extends TutorProfileRecord {
  city: City | null;
  offerings: TutorOfferingView[];
  districts: District[];
  metros: MetroStation[];
}

export interface ReviewRecord {
  id: string;
  tutor_id: string;
  author_id: string;
  author_name: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface CatalogData {
  subjects: Subject[];
  cities: City[];
  districts: District[];
  metros: MetroStation[];
  classLevels: ClassLevel[];
}
