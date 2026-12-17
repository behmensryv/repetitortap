import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { TutorCard } from "@/components/tutor/TutorCard";
import { getCatalogData } from "@/lib/queries/catalog";
import { getFeaturedTutors } from "@/lib/queries/tutors";

async function HeroSearchSection() {
  const catalog = await getCatalogData();

  return (
    <form
      action="/repetitorlar"
      method="GET"
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-lg shadow-slate-900/5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-4">
          <label htmlFor="hero-subject" className="sr-only">
            Fənn
          </label>
          <select
            id="hero-subject"
            name="subject"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="">Fənn seçin</option>
            {catalog.subjects.map((sub) => (
              <option key={sub.id} value={sub.slug}>
                {sub.name_az}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="hero-city" className="sr-only">
            Şəhər
          </label>
          <select
            id="hero-city"
            name="city"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="">Bütün şəhərlər</option>
            {catalog.cities.map((city) => (
              <option key={city.id} value={city.slug}>
                {city.name_az}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="hero-metro" className="sr-only">
            Metro
          </label>
          <select
            id="hero-metro"
            name="metro"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="">Metro (Bakı)</option>
            {catalog.metros.map((metro) => (
              <option key={metro.id} value={metro.slug}>
                m. {metro.name_az}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full h-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4" />
            Tap
          </button>
        </div>
      </div>
    </form>
  );
}

async function PopularSubjectsSection() {
  const catalog = await getCatalogData();
  const topSubjects = catalog.subjects.slice(0, 8);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {topSubjects.map((sub) => (
        <Link
          key={sub.id}
          href={`/repetitorlar?subject=${sub.slug}`}
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-400 hover:shadow-sm transition-all"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white transition-colors">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-slate-900">
              {sub.name_az}
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
        </Link>
      ))}
    </div>
  );
}

async function FeaturedTutorsSection() {
  const tutors = await getFeaturedTutors(6);

  if (tutors.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          Hazırda təsdiqlənmiş repetitor profilləri gözlənilir.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Repetitor kimi ilk profili yaradın və tələbələrlə görüşün.
        </p>
        <div className="mt-4">
          <Link
            href="/qeydiyyat?role=tutor"
            className="inline-flex rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Repetitor kimi qeydiyyatdan keç
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {tutors.map((tutor) => (
        <TutorCard key={tutor.id} tutor={tutor} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-teal-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <Sparkles className="h-3.5 w-3.5" />
              Azərbaycanın Etibarlı Repetitor Platforması
            </span>

            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Övladınız və özünüz üçün{" "}
              <span className="text-teal-700">ideal repetitoru</span> tapın
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              DİM abituriyent hazırlığı, məktəb fənləri, xarici dillər və
              ibtidai sinif üzrə təsdiqlənmiş müəllimləri fənn, metro
              stansiyası, rayon və AZN qiymətinə görə müqayisə edin.
            </p>
          </div>

          <div className="mx-auto max-w-4xl">
            <Suspense
              fallback={
                <div className="mt-8 h-20 animate-pulse rounded-2xl bg-slate-200" />
              }
            >
              <HeroSearchSection />
            </Suspense>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span>Populyar axtarışlar:</span>
              <Link
                href="/repetitorlar?subject=riyaziyyat"
                className="rounded-full bg-white border border-slate-200 px-3 py-1 hover:border-teal-400 text-slate-700"
              >
                Riyaziyyat
              </Link>
              <Link
                href="/repetitorlar?subject=ingilis-dili"
                className="rounded-full bg-white border border-slate-200 px-3 py-1 hover:border-teal-400 text-slate-700"
              >
                İngilis dili
              </Link>
              <Link
                href="/repetitorlar?metro=elmler-akademiyasi"
                className="rounded-full bg-white border border-slate-200 px-3 py-1 hover:border-teal-400 text-slate-700"
              >
                m. Elmlər Akademiyası
              </Link>
              <Link
                href="/repetitorlar?format=online"
                className="rounded-full bg-white border border-slate-200 px-3 py-1 hover:border-teal-400 text-slate-700"
              >
                Onlayn dərslər
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Subjects */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Populyar fənlər
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Ən çox axtarılan istiqamətlər üzrə müəllimlərə baxın
            </p>
          </div>
          <Link
            href="/repetitorlar"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
          >
            Hamısına bax
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          }
        >
          <PopularSubjectsSection />
        </Suspense>
      </section>

      {/* Featured Tutors */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Seçilmiş repetitorlar
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Valideyn və şagird rəylərinə görə yüksək qiymətləndirilmiş
              müəllimlər
            </p>
          </div>
          <Link
            href="/repetitorlar"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
          >
            Bütün repetitorlar
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          }
        >
          <FeaturedTutorsSection />
        </Suspense>
      </section>

      {/* How it Works */}
      <section
        id="nece-isleyir"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              RepetitorTap necə işləyir?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Cəmi 3 addımda uyğun müəllimi tapıb birbaşa əlaqə saxlayın
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-slate-50 p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white font-bold">
                1
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Fənn və məkana görə axtarın
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Şəhər, metro stansiyası, sinif səviyyəsi və AZN büdcənizə uyğun
                müəllimləri süzgəcdən keçirin.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white font-bold">
                2
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Profil və rəyləri müqayisə edin
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Müəllimin təhsili, təcrübəsi, dərs qiymətləri və real valideyn
                rəyləri ilə tanış olun.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white font-bold">
                3
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                WhatsApp və ya zənglə danışın
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Birbaşa WhatsApp və ya telefon vasitəsilə əlaqə saxlayıb ilk
                dərsi planlaşdırın.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-6 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Hər profil admin moderasiyasından keçir</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Rəylər yoxlanıldıqdan sonra dərc olunur</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Vasitəçi komissiya olmadan birbaşa əlaqə</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tutor CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-teal-800 px-6 py-10 sm:px-10 sm:py-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Peşəkar repetitorsunuz?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-teal-100">
              RepetitorTap-da öz profilinizi yaradın, dərslərinizi və AZN
              qiymətlərinizi paylaşın, yeni şagirdlər qazanın.
            </p>
          </div>
          <Link
            href="/qeydiyyat?role=tutor"
            className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-teal-900 shadow-sm hover:bg-teal-50 transition-colors shrink-0"
          >
            Repetitor profili yarat
          </Link>
        </div>
      </section>
    </div>
  );
}
