import { Suspense } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { UserMenu } from "./UserMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm group-hover:bg-teal-800 transition-colors">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Repetitor<span className="text-teal-700">Tap</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/repetitorlar"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              Repetitorları tap
            </Link>
            <Link
              href="/repetitorlar?format=online"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              Onlayn dərslər
            </Link>
            <Link
              href="/#nece-isleyir"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              Necə işləyir?
            </Link>
          </nav>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center gap-2">
              <div className="h-9 w-20 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
            </div>
          }
        >
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
