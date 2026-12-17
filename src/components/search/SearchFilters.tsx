"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, RotateCcw, Search, X } from "lucide-react";
import { TEACHING_FORMAT_LABELS } from "@/lib/utils/azerbaijan";
import type { CatalogData, TeachingFormat } from "@/types/database";

export interface ActiveFilterValues {
  q: string;
  subject: string;
  city: string;
  district: string;
  metro: string;
  format: string;
  classLevel: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

export function SearchFilters({
  catalog,
  initial,
}: {
  catalog: CatalogData;
  initial: ActiveFilterValues;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [values, setValues] = useState<ActiveFilterValues>(initial);

  const selectedCityObj = useMemo(
    () => catalog.cities.find((c) => c.slug === values.city) ?? null,
    [catalog.cities, values.city]
  );

  const availableDistricts = useMemo(() => {
    if (!selectedCityObj) return catalog.districts;
    return catalog.districts.filter((d) => d.city_id === selectedCityObj.id);
  }, [catalog.districts, selectedCityObj]);

  const availableMetros = useMemo(() => {
    if (!selectedCityObj) return catalog.metros;
    return catalog.metros.filter((m) => m.city_id === selectedCityObj.id);
  }, [catalog.metros, selectedCityObj]);

  const applyFilters = (nextValues: ActiveFilterValues) => {
    const params = new URLSearchParams();
    (Object.entries(nextValues) as [keyof ActiveFilterValues, string][]).forEach(
      ([key, val]) => {
        if (val && !(key === "sort" && val === "rating_desc")) {
          params.set(key, val);
        }
      }
    );
    const qs = params.toString();
    router.push(qs ? `/repetitorlar?${qs}` : "/repetitorlar");
    setMobileOpen(false);
  };

  const resetFilters = () => {
    const cleared: ActiveFilterValues = {
      q: "",
      subject: "",
      city: "",
      district: "",
      metro: "",
      format: "",
      classLevel: "",
      minPrice: "",
      maxPrice: "",
      sort: "rating_desc",
    };
    setValues(cleared);
    router.push("/repetitorlar");
    setMobileOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(values);
  };

  const filterFormBody = (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Açar söz (ad və ya fənn)
        </label>
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={values.q}
            onChange={(e) => setValues({ ...values, q: e.target.value })}
            placeholder="Məs: Riyaziyyat, DİM..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Fənn
        </label>
        <select
          value={values.subject}
          onChange={(e) => setValues({ ...values, subject: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
          <option value="">Bütün fənlər</option>
          {catalog.subjects.map((sub) => (
            <option key={sub.id} value={sub.slug}>
              {sub.name_az}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Sinif / Hazırlıq səviyyəsi
        </label>
        <select
          value={values.classLevel}
          onChange={(e) => setValues({ ...values, classLevel: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
          <option value="">Bütün səviyyələr</option>
          {catalog.classLevels.map((lvl) => (
            <option key={lvl.id} value={lvl.slug}>
              {lvl.name_az}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Şəhər
        </label>
        <select
          value={values.city}
          onChange={(e) =>
            setValues({
              ...values,
              city: e.target.value,
              district: "",
              metro: "",
            })
          }
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
          <option value="">Bütün şəhərlər</option>
          {catalog.cities.map((city) => (
            <option key={city.id} value={city.slug}>
              {city.name_az}
            </option>
          ))}
        </select>
      </div>

      {availableDistricts.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Rayon
          </label>
          <select
            value={values.district}
            onChange={(e) => setValues({ ...values, district: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          >
            <option value="">Bütün rayonlar</option>
            {availableDistricts.map((dist) => (
              <option key={dist.id} value={dist.slug}>
                {dist.name_az}
              </option>
            ))}
          </select>
        </div>
      )}

      {availableMetros.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Metro stansiyası
          </label>
          <select
            value={values.metro}
            onChange={(e) => setValues({ ...values, metro: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          >
            <option value="">Bütün stansiyalar</option>
            {availableMetros.map((metro) => (
              <option key={metro.id} value={metro.slug}>
                m. {metro.name_az}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Dərs formatı
        </label>
        <select
          value={values.format}
          onChange={(e) => setValues({ ...values, format: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
          <option value="">Hamısı</option>
          {(
            Object.keys(TEACHING_FORMAT_LABELS) as TeachingFormat[]
          ).map((fmt) => (
            <option key={fmt} value={fmt}>
              {TEACHING_FORMAT_LABELS[fmt]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-700 mb-1.5">
          Qiymət aralığı (AZN)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={values.minPrice}
            onChange={(e) => setValues({ ...values, minPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder="Maks"
            value={values.maxPrice}
            onChange={(e) => setValues({ ...values, maxPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Sıralama
        </label>
        <select
          value={values.sort}
          onChange={(e) => {
            const next = { ...values, sort: e.target.value };
            setValues(next);
            applyFilters(next);
          }}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        >
          <option value="rating_desc">Ən yüksək reytinq</option>
          <option value="price_asc">Əvvəlcə ucuz</option>
          <option value="price_desc">Əvvəlcə bahalı</option>
          <option value="experience_desc">Ən təcrübəli</option>
          <option value="newest">Ən yenilər</option>
        </select>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
        >
          Axtar
        </button>
        <button
          type="button"
          onClick={resetFilters}
          title="Filtrləri sıfırla"
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </form>
  );

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm"
        >
          <Filter className="h-4 w-4 text-teal-700" />
          Filtrlər və Sıralama
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-white h-full overflow-y-auto p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">Filtrlər</h2>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterFormBody}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit sticky top-20">
        <h2 className="text-base font-bold text-slate-900 mb-4">Filtrlər</h2>
        {filterFormBody}
      </aside>
    </>
  );
}
