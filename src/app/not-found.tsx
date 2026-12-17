import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
        404
      </p>
      <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
        Səhifə tapılmadı
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Axtardığınız repetitor profili və ya səhifə mövcud deyil.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Ana səhifə
        </Link>
        <Link
          href="/repetitorlar"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Repetitor axtar
        </Link>
      </div>
    </div>
  );
}
