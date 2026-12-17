import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, MessageSquare, MousePointerClick, Star } from "lucide-react";
import { TutorProfileForm } from "@/components/dashboard/TutorProfileForm";
import { getCurrentUserContext } from "@/lib/queries/auth";
import { getCatalogData } from "@/lib/queries/catalog";
import { getMyTutorDashboardData } from "@/lib/queries/tutors";
import { TUTOR_STATUS_META } from "@/lib/utils/azerbaijan";

export const metadata: Metadata = {
  title: "Repetitor Paneli",
};

async function DashboardContent() {
  const userCtx = await getCurrentUserContext();
  if (!userCtx) {
    redirect("/daxil-ol?next=/dashboard");
  }

  const role = userCtx.profile?.role ?? "student_parent";
  if (role === "student_parent") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">
          Bu bölmə repetitorlar üçündür
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Siz hazırda Valideyn / Şagird hesabı ilə daxil olmusunuz. Repetitorları
          axtarıb onlarla əlaqə saxlaya və ya rəy yaza bilərsiniz.
        </p>
        <div className="mt-6">
          <Link
            href="/repetitorlar"
            className="inline-flex rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Repetitorlara bax
          </Link>
        </div>
      </div>
    );
  }

  const [catalog, dashboard] = await Promise.all([
    getCatalogData(),
    getMyTutorDashboardData(userCtx.userId),
  ]);

  const statusMeta = dashboard.profile
    ? TUTOR_STATUS_META[dashboard.profile.status]
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Repetitor Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Profilinizi tamamlayın, fənlərinizi və AZN qiymətlərinizi idarə edin.
          </p>
        </div>

        {dashboard.profile?.status === "approved" && (
          <Link
            href={`/repetitorlar/${dashboard.profile.slug}`}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-100 transition-colors self-start"
          >
            <ExternalLink className="h-4 w-4" />
            İctimai profilə bax
          </Link>
        )}
      </div>

      {statusMeta && dashboard.profile && (
        <div className={`rounded-2xl border p-4 sm:p-5 ${statusMeta.className}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold">
              Profil statusu: {statusMeta.label}
            </span>
          </div>
          <p className="mt-1 text-sm opacity-90">{statusMeta.description}</p>
          {dashboard.profile.status === "rejected" &&
            dashboard.profile.rejection_reason && (
              <p className="mt-2 rounded-lg bg-white/80 p-2.5 text-sm font-medium text-rose-900">
                Moderator qeydi: {dashboard.profile.rejection_reason}
              </p>
            )}
        </div>
      )}

      {dashboard.profile && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Star className="h-4 w-4 text-amber-500" />
              Orta reytinq
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {dashboard.profile.avg_rating > 0
                ? dashboard.profile.avg_rating.toFixed(1)
                : "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MessageSquare className="h-4 w-4 text-teal-600" />
              Təsdiqlənmiş rəylər
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {dashboard.profile.review_count}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MousePointerClick className="h-4 w-4 text-indigo-600" />
              Əlaqə klikləri
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {dashboard.profile.contact_clicks}
            </p>
          </div>
        </div>
      )}

      <TutorProfileForm
        userId={userCtx.userId}
        defaultFullName={userCtx.profile?.full_name ?? ""}
        defaultPhone={userCtx.profile?.phone ?? ""}
        catalog={catalog}
        initialProfile={dashboard.profile}
        initialOfferings={dashboard.offerings}
        initialDistrictIds={dashboard.districtIds}
        initialMetroIds={dashboard.metroIds}
      />

      {dashboard.reviews.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Son rəylər</h2>
          <div className="space-y-3">
            {dashboard.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    {rev.author_name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating} / 5
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
