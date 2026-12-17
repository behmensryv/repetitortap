import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { AdminModerationBoard } from "@/components/admin/AdminModerationBoard";
import { getAdminDashboardData } from "@/lib/queries/admin";
import { getCurrentUserContext } from "@/lib/queries/auth";

export const metadata: Metadata = {
  title: "Admin Moderasiya Paneli",
};

async function AdminContent() {
  const userCtx = await getCurrentUserContext();
  if (!userCtx) {
    redirect("/daxil-ol?next=/admin");
  }

  if (userCtx.profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Giriş icazəsi yoxdur
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Bu səhifə yalnız platforma administratorları üçün əlçatandır.
        </p>
        <div className="mt-5">
          <Link
            href="/"
            className="inline-flex rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Ana səhifəyə qayıt
          </Link>
        </div>
      </div>
    );
  }

  const data = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Moderasiya Paneli
          </h1>
          <p className="text-sm text-slate-600">
            Repetitor profillərini təsdiqləyin və şagird/valideyn rəylərini
            moderasiya edin.
          </p>
        </div>
      </div>

      <AdminModerationBoard data={data} />
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}
