"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Send, Star } from "lucide-react";
import { submitReviewAction, type ReviewActionState } from "@/lib/actions/review";
import { REVIEW_STATUS_META } from "@/lib/utils/azerbaijan";
import type { ReviewRecord } from "@/types/database";

const initialState: ReviewActionState = {};

export function ReviewForm({
  tutorId,
  tutorSlug,
  isAuthenticated,
  isOwnProfile,
  existingReview,
}: {
  tutorId: string;
  tutorSlug: string;
  isAuthenticated: boolean;
  isOwnProfile: boolean;
  existingReview: ReviewRecord | null;
}) {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [state, formAction, isPending] = useActionState(
    submitReviewAction,
    initialState
  );

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
        <p className="font-medium text-slate-900">
          Bu repetitor haqqında rəy bildirmək istəyirsiniz?
        </p>
        <p className="mt-1 text-slate-600">
          Rəy və qiymət yazmaq üçün hesabınıza daxil olun.
        </p>
        <div className="mt-3 flex gap-2.5">
          <Link
            href={`/daxil-ol?next=/repetitorlar/${tutorSlug}`}
            className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Daxil ol
          </Link>
          <Link
            href="/qeydiyyat"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Qeydiyyat
          </Link>
        </div>
      </div>
    );
  }

  if (isOwnProfile) {
    return null;
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4"
    >
      <input type="hidden" name="tutorId" value={tutorId} />
      <input type="hidden" name="tutorSlug" value={tutorSlug} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">
          {existingReview ? "Rəyinizi yeniləyin" : "Rəy yazın"}
        </h3>
        {existingReview && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              REVIEW_STATUS_META[existingReview.status].className
            }`}
          >
            Cari status: {REVIEW_STATUS_META[existingReview.status].label}
          </span>
        )}
      </div>

      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{state.success}</span>
        </div>
      )}

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">
          Qiymətləndirmə
        </span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-1 cursor-pointer"
              aria-label={`${star} ulduz`}
            >
              <Star
                className={`h-6 w-6 transition-colors ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-medium text-slate-600">
            {rating} / 5
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="comment"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Təcrübəniz barədə yazın
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          required
          minLength={10}
          defaultValue={existingReview?.comment ?? ""}
          placeholder="Dərslərin keyfiyyəti, müəllimin izah tərzi və nəticələr barədə fikrinizi bölüşün..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
      >
        <Send className="h-3.5 w-3.5" />
        {isPending ? "Göndərilir..." : "Rəyi göndər"}
      </button>
    </form>
  );
}
