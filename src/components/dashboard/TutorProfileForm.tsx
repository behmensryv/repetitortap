"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { saveTutorProfileAction, type SaveTutorState } from "@/lib/actions/tutor";
import { createClient } from "@/lib/supabase/client";
import {
  TEACHING_FORMAT_LABELS,
  TEACHING_LANGUAGE_LABELS,
  getInitials,
} from "@/lib/utils/azerbaijan";
import type {
  CatalogData,
  TeachingFormat,
  TutorProfileRecord,
} from "@/types/database";

interface OfferingDraft {
  subjectId: string;
  classLevelId: string;
  priceAzn: string;
  lessonDurationMin: number;
}

interface TutorProfileFormProps {
  userId: string;
  defaultFullName: string;
  defaultPhone: string;
  catalog: CatalogData;
  initialProfile: TutorProfileRecord | null;
  initialOfferings: {
    subjectId: string;
    classLevelId: string;
    priceAzn: number;
    lessonDurationMin: number;
  }[];
  initialDistrictIds: string[];
  initialMetroIds: string[];
}

const initialState: SaveTutorState = {};

export function TutorProfileForm({
  userId,
  defaultFullName,
  defaultPhone,
  catalog,
  initialProfile,
  initialOfferings,
  initialDistrictIds,
  initialMetroIds,
}: TutorProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    saveTutorProfileAction,
    initialState
  );

  const defaultCityId =
    initialProfile?.city_id ?? catalog.cities[0]?.id ?? "";

  const [cityId, setCityId] = useState(defaultCityId);
  const [avatarUrl, setAvatarUrl] = useState<string>(
    initialProfile?.avatar_url ?? ""
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [selectedFormats, setSelectedFormats] = useState<TeachingFormat[]>(
    initialProfile?.teaching_formats?.length
      ? initialProfile.teaching_formats
      : ["online"]
  );
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    initialProfile?.teaching_languages?.length
      ? initialProfile.teaching_languages
      : ["az"]
  );
  const [selectedDistricts, setSelectedDistricts] =
    useState<string[]>(initialDistrictIds);
  const [selectedMetros, setSelectedMetros] =
    useState<string[]>(initialMetroIds);

  const [offerings, setOfferings] = useState<OfferingDraft[]>(() => {
    if (initialOfferings.length > 0) {
      return initialOfferings.map((o) => ({
        subjectId: o.subjectId,
        classLevelId: o.classLevelId,
        priceAzn: String(o.priceAzn),
        lessonDurationMin: o.lessonDurationMin,
      }));
    }
    return [
      {
        subjectId: catalog.subjects[0]?.id ?? "",
        classLevelId: catalog.classLevels[0]?.id ?? "",
        priceAzn: "15",
        lessonDurationMin: 60,
      },
    ];
  });

  const cityDistricts = useMemo(
    () => catalog.districts.filter((d) => d.city_id === cityId),
    [catalog.districts, cityId]
  );

  const cityMetros = useMemo(
    () => catalog.metros.filter((m) => m.city_id === cityId),
    [catalog.metros, cityId]
  );

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Yalnız JPG, PNG və ya WEBP şəkilləri yükləyə bilərsiniz.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError("Şəklin ölçüsü maksimum 3 MB olmalıdır.");
      return;
    }

    try {
      setUploadingAvatar(true);
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${userId}/${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("tutor-avatars")
        .upload(filePath, file, { upsert: true });

      if (error) {
        setUploadError("Şəkil yüklənərkən xəta baş verdi.");
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("tutor-avatars").getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
    } catch {
      setUploadError("Şəkil yükləmək mümkün olmadı.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const toggleItem = <T extends string>(
    list: T[],
    setList: (next: T[]) => void,
    value: T
  ) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const addOfferingRow = () => {
    setOfferings((prev) => [
      ...prev,
      {
        subjectId: catalog.subjects[0]?.id ?? "",
        classLevelId: catalog.classLevels[0]?.id ?? "",
        priceAzn: "15",
        lessonDurationMin: 60,
      },
    ]);
  };

  const removeOfferingRow = (index: number) => {
    setOfferings((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateOffering = (
    index: number,
    patch: Partial<OfferingDraft>
  ) => {
    setOfferings((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  };

  const offeringsJson = JSON.stringify(
    offerings.map((o) => ({
      subjectId: o.subjectId,
      classLevelId: o.classLevelId,
      priceAzn: Number(o.priceAzn),
      lessonDurationMin: o.lessonDurationMin,
    }))
  );

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="avatarUrl" value={avatarUrl} />
      <input type="hidden" name="offeringsJson" value={offeringsJson} />
      {selectedFormats.map((fmt) => (
        <input key={fmt} type="hidden" name="teachingFormats" value={fmt} />
      ))}
      {selectedLanguages.map((lang) => (
        <input key={lang} type="hidden" name="teachingLanguages" value={lang} />
      ))}
      {selectedDistricts.map((distId) => (
        <input key={distId} type="hidden" name="districtIds" value={distId} />
      ))}
      {selectedMetros.map((metroId) => (
        <input key={metroId} type="hidden" name="metroIds" value={metroId} />
      ))}

      {state.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      {/* 1. Photo & Basic Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          1. Şəxsi məlumatlar və əlaqə
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="h-20 w-20 rounded-2xl border border-slate-200 bg-teal-50 flex items-center justify-center overflow-hidden shrink-0">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt="Profil şəkli"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-teal-700">
                {getInitials(initialProfile?.full_name || defaultFullName)}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="h-4 w-4 text-slate-500" />
              <span>
                {uploadingAvatar ? "Yüklənir..." : "Profil şəkli yüklə"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
            <p className="text-xs text-slate-500">
              JPG, PNG və ya WEBP formatında, maksimum 3 MB.
            </p>
            {uploadError && (
              <p className="text-xs text-rose-600 font-medium">{uploadError}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Ad və Soyad *
            </label>
            <input
              name="fullName"
              type="text"
              required
              defaultValue={initialProfile?.full_name || defaultFullName}
              placeholder="Məsələn: Leyla Məmmədova"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Təcrübə (il) *
            </label>
            <input
              name="experienceYears"
              type="number"
              min={0}
              max={70}
              required
              defaultValue={initialProfile?.experience_years ?? 3}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Telefon nömrəsi *
            </label>
            <input
              name="phoneNumber"
              type="tel"
              required
              defaultValue={initialProfile?.phone_number || defaultPhone}
              placeholder="+994 50 123 45 67"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              WhatsApp nömrəsi *
            </label>
            <input
              name="whatsappNumber"
              type="tel"
              required
              defaultValue={
                initialProfile?.whatsapp_number
                  ? `+${initialProfile.whatsapp_number}`
                  : defaultPhone
              }
              placeholder="+994 50 123 45 67"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Qısa başlıq *
          </label>
          <input
            name="headline"
            type="text"
            required
            defaultValue={initialProfile?.headline ?? ""}
            placeholder="Məsələn: DİM və Abituriyentlər üçün Riyaziyyat üzrə 10 illik təcrübəli müəllim"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Təhsil *
          </label>
          <input
            name="education"
            type="text"
            required
            defaultValue={initialProfile?.education ?? ""}
            placeholder="Məsələn: Bakı Dövlət Universiteti — Tətbiqi riyaziyyat (Magistr)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Haqqınızda və dərs metodikanız *
          </label>
          <textarea
            name="bio"
            rows={4}
            required
            defaultValue={initialProfile?.bio ?? ""}
            placeholder="Tədris təcrübəniz, şagirdlərinizin nəticələri və dərslərin necə keçirilməsi barədə ətraflı yazın..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>
      </section>

      {/* 2. Formats, Languages & Location */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          2. Dərs formatı, bölmə və məkan
        </h2>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">
            Tədris formatları *
          </span>
          <div className="flex flex-wrap gap-2.5">
            {(
              Object.keys(TEACHING_FORMAT_LABELS) as TeachingFormat[]
            ).map((fmt) => {
              const active = selectedFormats.includes(fmt);
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    toggleItem(selectedFormats, setSelectedFormats, fmt)
                  }
                  className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {TEACHING_FORMAT_LABELS[fmt]}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">
            Tədris bölmələri *
          </span>
          <div className="flex flex-wrap gap-2.5">
            {Object.entries(TEACHING_LANGUAGE_LABELS).map(([code, label]) => {
              const active = selectedLanguages.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() =>
                    toggleItem(selectedLanguages, setSelectedLanguages, code)
                  }
                  className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Şəhər *
          </label>
          <select
            name="cityId"
            value={cityId}
            onChange={(e) => {
              setCityId(e.target.value);
              setSelectedDistricts([]);
              setSelectedMetros([]);
            }}
            className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            {catalog.cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name_az}
              </option>
            ))}
          </select>
        </div>

        {cityDistricts.length > 0 && (
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Rayonlar (əyani dərslər üçün)
            </span>
            <div className="flex flex-wrap gap-2">
              {cityDistricts.map((dist) => {
                const active = selectedDistricts.includes(dist.id);
                return (
                  <button
                    key={dist.id}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        selectedDistricts,
                        setSelectedDistricts,
                        dist.id
                      )
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-teal-600 bg-teal-50 text-teal-800"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {dist.name_az}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {cityMetros.length > 0 && (
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Yaxın metro stansiyaları
            </span>
            <div className="flex flex-wrap gap-2">
              {cityMetros.map((metro) => {
                const active = selectedMetros.includes(metro.id);
                return (
                  <button
                    key={metro.id}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedMetros, setSelectedMetros, metro.id)
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-teal-600 bg-teal-50 text-teal-800"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    m. {metro.name_az}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. Subjects & AZN Pricing */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              3. Fənlər və qiymətlər (AZN)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hər fənn və sinif səviyyəsi üçün dərs qiymətini AZN ilə qeyd edin.
            </p>
          </div>
          <button
            type="button"
            onClick={addOfferingRow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            Fənn əlavə et
          </button>
        </div>

        <div className="space-y-3">
          {offerings.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Fənn
                </label>
                <select
                  value={item.subjectId}
                  onChange={(e) =>
                    updateOffering(idx, { subjectId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {catalog.subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name_az}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Sinif / Səviyyə
                </label>
                <select
                  value={item.classLevelId}
                  onChange={(e) =>
                    updateOffering(idx, { classLevelId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {catalog.classLevels.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.name_az}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Qiymət (AZN)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  step="0.5"
                  required
                  value={item.priceAzn}
                  onChange={(e) =>
                    updateOffering(idx, { priceAzn: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Müddət
                  </label>
                  <select
                    value={item.lessonDurationMin}
                    onChange={(e) =>
                      updateOffering(idx, {
                        lessonDurationMin: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value={45}>45 dəq</option>
                    <option value={60}>60 dəq</option>
                    <option value={90}>90 dəq</option>
                    <option value={120}>120 dəq</option>
                  </select>
                </div>

                {offerings.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeOfferingRow(idx)}
                    title="Sil"
                    className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {isPending ? "Yadda saxlanılır..." : "Profili yadda saxla"}
        </button>
      </div>
    </form>
  );
}
