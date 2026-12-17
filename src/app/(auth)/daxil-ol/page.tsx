import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Daxil ol",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      {params.error === "auth_callback" && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Təsdiq linki etibarsızdır və ya vaxtı bitib. Zəhmət olmasa yenidən daxil olun.
        </div>
      )}
      <LoginForm nextPath={params.next} />
    </>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Hesabınıza daxil olun</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Repetitor profilinizi idarə edin və ya müəllimlərə rəy bildirin.
          </p>
        </div>

        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-100" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
