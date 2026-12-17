import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import {
  SearchFilters,
  type ActiveFilterValues,
} from "@/components/search/SearchFilters";
import { TutorCard } from "@/components/tutor/TutorCard";
import { getCatalogData } from "@/lib/queries/catalog";
import { searchApprovedTutors } from "@/lib/queries/tutors";
import type { TeachingFormat } from "@/types/database";

export const metadata: Metadata = {
  title: "Repetitor Axtarışı",
  description:
    "Fənn, şəhər, rayon, metro stansiyası, dərs formatı və AZN qiymətinə görə repetitor tapın.",
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function strParam(params: RawSearchParams, key: string): string {
  const val = params[key];
  return typeof val === "string" ? val : "";
}

async function TutorsSearchContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(strParam(params, "page") || "1") || 1);

  const initial: ActiveFilterValues = {
    q: strParam(params, "q"),
    subject: strParam(params, "subject"),
    city: strParam(params, "city"),
    district: strParam(params, "district"),
    metro: strParam(params, "metro"),
    format: strParam(params, "format"),
    classLevel: strParam(params, "classLevel"),
    minPrice: strParam(params, "minPrice"),
    maxPrice: strParam(params, "maxPrice"),
    sort: strParam(params, "sort") || "rating_desc",
  };

  const minPriceNum =
    initial.minPrice && !Number.isNaN(Number(initial.minPrice))
      ? Number(initial.minPrice)
      : undefined;
  const maxPriceNum =
    initial.maxPrice && !Number.isNaN(Number(initial.maxPrice))
      ? Number(initial.maxPrice)
      : undefined;

  const validFormats = new Set([
    "online",
    "in_person_tutor",
    "in_person_student",
  ]);
  const formatFilter = validFormats.has(initial.format)
    ? (initial.format as TeachingFormat)
    : "";

  const [catalog, searchRes] = await Promise.all([
    getCatalogData(),
    searchApprovedTutors({
      query: initial.q || undefined,
      subject: initial.subject || undefined,
      city: initial.city || undefined,
      district: initial.district || undefined,
      metro: initial.metro || undefined,
      format: formatFilter,
      classLevel: initial.classLevel || undefined,
      minPrice: minPriceNum,
      maxPrice: maxPriceNum,
      sort: initial.sort as
        | "rating_desc"
        | "price_asc"
        | "price_desc"
        | "experience_desc"
        | "newest",
      page,
      pageSize: 12,
    }),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(searchRes.totalCount / searchRes.pageSize)
  );

  const buildPageHref = (targetPage: number) => {
    const nextParams = new URLSearchParams();
    Object.entries(initial).forEach(([k, v]) => {
      if (v && !(k === "sort" && v === "rating_desc")) {
        nextParams.set(k, v);
      }
    });
    if (targetPage > 1) nextParams.set("page", String(targetPage));
    const qs = nextParams.toString();
    return qs ? `/repetitorlar?${qs}` : "/repetitorlar";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-3">
        <SearchFilters catalog={catalog} initial={initial} />
      </div>

      <div className="lg:col-span-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Repetitorlar{" "}
            <span className="text-base font-medium text-slate-500">
              ({searchRes.totalCount} nəticə)
            </span>
          </h1>
        </div>

        {searchRes.tutors.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <SearchX className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Seçdiyiniz filtrlərə uyğun repetitor tapılmadı
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              Filtrləri genişləndirməyi sınayın və ya Azərbaycanın istənilən
              nöqtəsindən qoşula biləcəyiniz onlayn dərslərə baxın.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/repetitorlar"
                className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Bütün filtrləri sıfırla
              </Link>
              <Link
                href="/repetitorlar?format=online"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Onlayn repetitorlara bax
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {searchRes.tutors.map((tutor) => (
                <TutorCard key={tutor.id} tutor={tutor} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                {page > 1 && (
                  <Link
                    href={buildPageHref(page - 1)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Əvvəlki
                  </Link>
                )}
                <span className="text-sm text-slate-600">
                  Səhifə {page} / {totalPages}
                </span>
                {page < totalPages && (
                  <Link
                    href={buildPageHref(page + 1)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Növbəti
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function TutorsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3 h-96 animate-pulse rounded-2xl bg-slate-200" />
            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          </div>
        }
      >
        <TutorsSearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
