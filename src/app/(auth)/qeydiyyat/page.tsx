import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Qeydiyyat",
};

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const defaultRole = params.role === "tutor" ? "tutor" : "student_parent";
  return <RegisterForm defaultRole={defaultRole} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">RepetitorTap-da qeydiyyat</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Valideyn, şagird və ya repetitor kimi bir neçə saniyəyə qoşulun.
          </p>
        </div>

        <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-slate-100" />}>
          <RegisterContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
