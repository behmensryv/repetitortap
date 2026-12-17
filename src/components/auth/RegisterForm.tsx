"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, GraduationCap, User, UserPlus } from "lucide-react";
import { registerAction, type AuthActionState } from "@/lib/actions/auth";

const initialState: AuthActionState = {};

export function RegisterForm({
  defaultRole = "student_parent",
}: {
  defaultRole?: "student_parent" | "tutor";
}) {
  const [role, setRole] = useState<"student_parent" | "tutor">(defaultRole);
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="role" value={role} />

      <div>
        <span className="block text-sm font-medium text-slate-700 mb-2">
          Qeydiyyat növünü seçin
        </span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("student_parent")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-center transition-all cursor-pointer ${
              role === "student_parent"
                ? "border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/20"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-sm font-semibold">Valideyn / Şagird</span>
            <span className="text-[11px] text-slate-500">Rəy yazmaq və izləmək</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("tutor")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-center transition-all cursor-pointer ${
              role === "tutor"
                ? "border-teal-600 bg-teal-50/70 text-teal-900 ring-2 ring-teal-600/20"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            <GraduationCap className="h-5 w-5" />
            <span className="text-sm font-semibold">Repetitor</span>
            <span className="text-[11px] text-slate-500">Profil yaratmaq və tələbə tapmaq</span>
          </button>
        </div>
      </div>

      {state.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{state.success}</span>
        </div>
      )}

      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1.5">
          Ad və Soyad
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          placeholder="Məsələn: Leyla Məmmədova"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
          E-poçt ünvanı
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="numune@mail.az"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
          Telefon nömrəsi {role === "student_parent" ? "(İstəyə bağlı)" : ""}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="+994 50 123 45 67"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
          Şifrə
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="Ən azı 6 simvol"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
      >
        <UserPlus className="h-4 w-4" />
        {isPending ? "Qeydiyyat aparılır..." : "Qeydiyyatı tamamla"}
      </button>

      <p className="text-center text-sm text-slate-600 pt-2">
        Artıq hesabınız var?{" "}
        <Link href="/daxil-ol" className="font-semibold text-teal-700 hover:text-teal-800">
          Daxil olun
        </Link>
      </p>
    </form>
  );
}
