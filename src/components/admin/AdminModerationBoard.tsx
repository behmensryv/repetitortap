"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Ban,
  Check,
  ExternalLink,
  MessageSquare,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  moderateReviewAction,
  moderateTutorAction,
} from "@/lib/actions/admin";
import type { AdminDashboardData } from "@/lib/queries/admin";
import {
  REVIEW_STATUS_META,
  TUTOR_STATUS_META,
  formatAzn,
} from "@/lib/utils/azerbaijan";

export function AdminModerationBoard({ data }: { data: AdminDashboardData }) {
  const [activeTab, setActiveTab] = useState<"tutors" | "reviews">("tutors");
  const [tutorFilter, setTutorFilter] = useState<string>("all");
  const [reviewFilter, setReviewFilter] = useState<string>("all");
  const [rejectingTutorId, setRejectingTutorId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const filteredTutors = data.tutors.filter((t) =>
    tutorFilter === "all" ? true : t.status === tutorFilter
  );

  const filteredReviews = data.reviews.filter((r) =>
    reviewFilter === "all" ? true : r.status === reviewFilter
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500">
            Gözləyən profillər
          </span>
          <p className="mt-1.5 text-2xl font-bold text-amber-600">
            {data.stats.pendingTutors}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500">
            Təsdiqlənmiş repetitorlar
          </span>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">
            {data.stats.approvedTutors}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500">
            Gözləyən rəylər
          </span>
          <p className="mt-1.5 text-2xl font-bold text-amber-600">
            {data.stats.pendingReviews}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-medium text-slate-500">
            Ümumi əlaqə klikləri
          </span>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {data.stats.totalContactClicks}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("tutors")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "tutors"
              ? "bg-teal-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Users className="h-4 w-4" />
          Repetitor profilləri ({data.tutors.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "reviews"
              ? "bg-teal-700 text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Rəylər ({data.reviews.length})
        </button>
      </div>

      {/* Tutors Moderation Tab */}
      {activeTab === "tutors" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: "Hamısı" },
              { key: "pending", label: "Yoxlanılır" },
              { key: "approved", label: "Təsdiqlənib" },
              { key: "rejected", label: "Rədd edilib" },
              { key: "suspended", label: "Dayandırılıb" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTutorFilter(item.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  tutorFilter === item.key
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredTutors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Bu filtr üzrə repetitor profili tapılmadı.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTutors.map((tutor) => {
                const badge = TUTOR_STATUS_META[tutor.status];
                const isRejecting = rejectingTutorId === tutor.id;

                return (
                  <div
                    key={tutor.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {tutor.full_name}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-700">
                          {tutor.headline}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>Şəhər: {tutor.city_name_az ?? "—"}</span>
                          <span>Təcrübə: {tutor.experience_years} il</span>
                          <span>Tel: {tutor.phone_number}</span>
                          <span>
                            Min qiymət: {formatAzn(tutor.min_price_azn)}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/repetitorlar/${tutor.slug}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 self-start shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Bax
                      </Link>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1">
                      <p>
                        <strong>Təhsil:</strong> {tutor.education}
                      </p>
                      <p className="line-clamp-3">
                        <strong>Haqqında:</strong> {tutor.bio}
                      </p>
                      {tutor.rejection_reason && (
                        <p className="text-rose-700">
                          <strong>Rədd səbəbi:</strong> {tutor.rejection_reason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {tutor.status !== "approved" && (
                        <form action={moderateTutorAction}>
                          <input type="hidden" name="tutorId" value={tutor.id} />
                          <input
                            type="hidden"
                            name="tutorSlug"
                            value={tutor.slug}
                          />
                          <input type="hidden" name="status" value="approved" />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Təsdiqlə
                          </button>
                        </form>
                      )}

                      {tutor.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingTutorId(isRejecting ? null : tutor.id);
                            setRejectReason("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Rədd et
                        </button>
                      )}

                      {tutor.status === "approved" && (
                        <form action={moderateTutorAction}>
                          <input type="hidden" name="tutorId" value={tutor.id} />
                          <input
                            type="hidden"
                            name="tutorSlug"
                            value={tutor.slug}
                          />
                          <input
                            type="hidden"
                            name="status"
                            value="suspended"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Dayandır
                          </button>
                        </form>
                      )}
                    </div>

                    {isRejecting && (
                      <form
                        action={async (fd) => {
                          await moderateTutorAction(fd);
                          setRejectingTutorId(null);
                        }}
                        className="flex flex-col sm:flex-row gap-2 rounded-xl border border-rose-200 bg-rose-50/50 p-3"
                      >
                        <input type="hidden" name="tutorId" value={tutor.id} />
                        <input
                          type="hidden"
                          name="tutorSlug"
                          value={tutor.slug}
                        />
                        <input type="hidden" name="status" value="rejected" />
                        <input
                          type="text"
                          name="rejectionReason"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Rədd edilmə səbəbini yazın (məs: Təhsil məlumatını dəqiqləşdirin)..."
                          className="flex-1 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Rəddi təsdiqlə
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Reviews Moderation Tab */}
      {activeTab === "reviews" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: "Hamısı" },
              { key: "pending", label: "Gözləmədə" },
              { key: "approved", label: "Təsdiqlənib" },
              { key: "rejected", label: "Rədd edilib" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setReviewFilter(item.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  reviewFilter === item.key
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredReviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Bu filtr üzrə rəy tapılmadı.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((rev) => {
                const badge = REVIEW_STATUS_META[rev.status];
                return (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-bold text-slate-900">
                          {rev.author_name}
                        </span>
                        <span className="text-slate-400">→</span>
                        <Link
                          href={`/repetitorlar/${rev.tutor_slug}`}
                          className="font-semibold text-teal-700 hover:underline"
                        >
                          {rev.tutor_name}
                        </Link>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating} / 5
                      </span>
                    </div>

                    <p className="text-sm text-slate-700">{rev.comment}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {rev.status !== "approved" && (
                        <form action={moderateReviewAction}>
                          <input type="hidden" name="reviewId" value={rev.id} />
                          <input
                            type="hidden"
                            name="tutorSlug"
                            value={rev.tutor_slug}
                          />
                          <input type="hidden" name="action" value="approved" />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Təsdiqlə
                          </button>
                        </form>
                      )}

                      {rev.status !== "rejected" && (
                        <form action={moderateReviewAction}>
                          <input type="hidden" name="reviewId" value={rev.id} />
                          <input
                            type="hidden"
                            name="tutorSlug"
                            value={rev.tutor_slug}
                          />
                          <input type="hidden" name="action" value="rejected" />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            Rədd et
                          </button>
                        </form>
                      )}

                      <form action={moderateReviewAction}>
                        <input type="hidden" name="reviewId" value={rev.id} />
                        <input
                          type="hidden"
                          name="tutorSlug"
                          value={rev.tutor_slug}
                        />
                        <input type="hidden" name="action" value="delete" />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Sil
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
