import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Clock,
  GraduationCap,
  Languages,
  MapPin,
  Star,
  TrainFront,
} from "lucide-react";
import { ContactButtons } from "@/components/tutor/ContactButtons";
import { ReviewForm } from "@/components/tutor/ReviewForm";
import { getCurrentUserContext } from "@/lib/queries/auth";
import { getTutorBySlug } from "@/lib/queries/tutors";
import {
  TEACHING_FORMAT_LABELS,
  TEACHING_LANGUAGE_LABELS,
  formatAzn,
  getInitials,
} from "@/lib/utils/azerbaijan";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { tutor } = await getTutorBySlug(slug);
  if (!tutor) {
    return { title: "Repetitor tapılmadı" };
  }
  return {
    title: `${tutor.full_name} — Repetitor`,
    description: tutor.headline || tutor.bio.slice(0, 150),
  };
}

async function TutorProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const userCtx = await getCurrentUserContext();
  const { tutor, reviews, myReview } = await getTutorBySlug(
    slug,
    userCtx?.userId
  );

  if (!tutor) {
    notFound();
  }

  const isOwner = userCtx?.userId === tutor.user_id;
  const isAdmin = userCtx?.profile?.role === "admin";
  if (tutor.status !== "approved" && !isOwner && !isAdmin) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Link
        href="/repetitorlar"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Bütün repetitorlara qayıt
      </Link>

      {tutor.status !== "approved" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
          Bu profil hazırda ictimaiyyət üçün görünmür (Status: {tutor.status}).
          Yalnız siz və administrator görə bilər.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <div className="h-24 w-24 rounded-2xl border border-slate-200 bg-teal-50 flex items-center justify-center overflow-hidden shrink-0">
                {tutor.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tutor.avatar_url}
                    alt={tutor.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-teal-700">
                    {getInitials(tutor.full_name)}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {tutor.full_name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                    <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />
                    Təsdiqlənib
                  </span>
                </div>

                {tutor.headline && (
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-700">
                    {tutor.headline}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {tutor.review_count > 0
                      ? `${tutor.avg_rating.toFixed(1)} (${tutor.review_count} rəy)`
                      : "Hələ rəy yoxdur"}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-slate-400" />
                    {tutor.experience_years} il təcrübə
                  </span>

                  {tutor.city && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {tutor.city.name_az}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <ContactButtons
                tutorId={tutor.id}
                tutorName={tutor.full_name}
                phoneNumber={tutor.phone_number}
                whatsappNumber={tutor.whatsapp_number}
              />
            </div>
          </section>

          {/* Bio & Education */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Repetitor haqqında
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {tutor.bio}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-teal-700" />
                Təhsil
              </h3>
              <p className="mt-1 text-sm text-slate-700">{tutor.education}</p>
            </div>
          </section>

          {/* Subjects & AZN Prices */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <BookOpen className="h-5 w-5 text-teal-700" />
              Fənlər və Qiymətlər (AZN)
            </h2>

            {tutor.offerings.length === 0 ? (
              <p className="text-sm text-slate-500">
                Fənn məlumatı əlavə edilməyib.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Fənn</th>
                      <th className="py-2.5 pr-4 font-semibold">Səviyyə</th>
                      <th className="py-2.5 pr-4 font-semibold">Müddət</th>
                      <th className="py-2.5 font-semibold text-right">Qiymət</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tutor.offerings.map((off) => (
                      <tr key={off.id}>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          {off.subject_name_az}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          {off.class_level_name_az}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {off.lesson_duration_min} dəq
                          </span>
                        </td>
                        <td className="py-3 font-bold text-teal-800 text-right">
                          {formatAzn(off.price_azn)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Reviews */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-900">
              Şagird və Valideyn Rəyləri ({reviews.length})
            </h2>

            <ReviewForm
              tutorId={tutor.id}
              tutorSlug={tutor.slug}
              isAuthenticated={Boolean(userCtx)}
              isOwnProfile={isOwner}
              existingReview={myReview}
            />

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">
                Bu repetitor haqqında hələ təsdiqlənmiş rəy yoxdur. İlk rəyi siz
                yazın!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {rev.author_name}
                      </span>
                      <div className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{rev.rating} / 5</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString("az-AZ")}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Side Column */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5 sticky top-20">
            <div>
              <span className="text-xs font-medium text-slate-500">
                Başlanğıc qiymət
              </span>
              <p className="mt-0.5 text-2xl font-bold text-teal-800">
                {tutor.min_price_azn !== null
                  ? formatAzn(tutor.min_price_azn)
                  : "Razılaşma ilə"}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Dərs formatları
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {tutor.teaching_formats.map((fmt) => (
                  <span
                    key={fmt}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {TEACHING_FORMAT_LABELS[fmt]}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <Languages className="h-3.5 w-3.5" />
                Tədris bölmələri
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {tutor.teaching_languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800"
                  >
                    {TEACHING_LANGUAGE_LABELS[lang] ?? lang}
                  </span>
                ))}
              </div>
            </div>

            {tutor.districts.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  <MapPin className="h-3.5 w-3.5" />
                  Rayonlar
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.districts.map((dist) => (
                    <span
                      key={dist.id}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {dist.name_az}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tutor.metros.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  <TrainFront className="h-3.5 w-3.5" />
                  Yaxın metro stansiyaları
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {tutor.metros.map((metro) => (
                    <span
                      key={metro.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      m. {metro.name_az}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TutorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        }
      >
        <TutorProfileContent params={params} />
      </Suspense>
    </div>
  );
}
