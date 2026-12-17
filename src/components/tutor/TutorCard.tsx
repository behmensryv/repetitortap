import Link from "next/link";
import { BadgeCheck, Briefcase, MapPin, Star } from "lucide-react";
import {
  TEACHING_FORMAT_LABELS,
  formatAzn,
  getInitials,
} from "@/lib/utils/azerbaijan";
import type { TutorCardItem } from "@/types/database";

export function TutorCard({ tutor }: { tutor: TutorCardItem }) {
  const subjects = tutor.subjects ?? [];
  const metros = tutor.metros ?? [];
  const priceText =
    tutor.min_price_azn !== null
      ? tutor.max_price_azn && tutor.max_price_azn > tutor.min_price_azn
        ? `${formatAzn(tutor.min_price_azn)} – ${formatAzn(tutor.max_price_azn)}`
        : `${formatAzn(tutor.min_price_azn)} / dərs`
      : "Razılaşma ilə";

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300 hover:shadow-md transition-all">
      <div>
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-2xl border border-slate-200 bg-teal-50 flex items-center justify-center overflow-hidden shrink-0">
            {tutor.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tutor.avatar_url}
                alt={tutor.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-lg font-bold text-teal-700">
                {getInitials(tutor.full_name)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/repetitorlar/${tutor.slug}`}
                className="truncate text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors"
              >
                {tutor.full_name}
              </Link>
              <span title="Təsdiqlənmiş repetitor" className="shrink-0">
                <BadgeCheck className="h-4 w-4 text-teal-600" />
              </span>
            </div>

            <p className="mt-1 line-clamp-2 text-xs text-slate-600 leading-relaxed">
              {tutor.headline || tutor.bio}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {tutor.review_count > 0
                  ? `${tutor.avg_rating.toFixed(1)} (${tutor.review_count})`
                  : "Yeni"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                {tutor.experience_years} il təcrübə
              </span>
            </div>
          </div>
        </div>

        {subjects.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {subjects.slice(0, 3).map((subj) => (
              <span
                key={subj}
                className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800"
              >
                {subj}
              </span>
            ))}
            {subjects.length > 3 && (
              <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                +{subjects.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          {tutor.city_name_az && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {tutor.city_name_az}
              {metros.length > 0 ? ` · m. ${metros.slice(0, 2).join(", ")}` : ""}
            </span>
          )}
        </div>

        {tutor.teaching_formats.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tutor.teaching_formats.map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {TEACHING_FORMAT_LABELS[fmt]}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="block text-[11px] text-slate-500">Qiymət</span>
          <span className="text-sm font-bold text-slate-900">{priceText}</span>
        </div>

        <Link
          href={`/repetitorlar/${tutor.slug}`}
          className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Profilə bax
        </Link>
      </div>
    </article>
  );
}
