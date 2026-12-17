import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="text-base font-bold text-slate-900">
                Repetitor<span className="text-teal-700">Tap</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-xs">
              Azərbaycan üzrə şagirdlər, valideynlər və peşəkar repetitorları bir araya gətirən etibarlı təhsil platforması.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Platforma</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/repetitorlar" className="hover:text-teal-700 transition-colors">
                  Bütün repetitorlar
                </Link>
              </li>
              <li>
                <Link href="/repetitorlar?subject=riyaziyyat" className="hover:text-teal-700 transition-colors">
                  Riyaziyyat repetitorları
                </Link>
              </li>
              <li>
                <Link href="/repetitorlar?subject=ingilis-dili" className="hover:text-teal-700 transition-colors">
                  İngilis dili repetitorları
                </Link>
              </li>
              <li>
                <Link href="/repetitorlar?format=online" className="hover:text-teal-700 transition-colors">
                  Onlayn hazırlıq
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">İstifadəçilər üçün</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/qeydiyyat?role=tutor" className="hover:text-teal-700 transition-colors">
                  Repetitor kimi qeydiyyat
                </Link>
              </li>
              <li>
                <Link href="/qeydiyyat" className="hover:text-teal-700 transition-colors">
                  Valideyn / Şagird hesabı
                </Link>
              </li>
              <li>
                <Link href="/daxil-ol" className="hover:text-teal-700 transition-colors">
                  Hesaba daxil ol
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 RepetitorTap. Bütün hüquqlar qorunur.</p>
          <p>Azərbaycan dili · Qiymətlər AZN (₼) ilə göstərilir</p>
        </div>
      </div>
    </footer>
  );
}
