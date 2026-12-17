import Link from "next/link";
import { LogOut, ShieldCheck, UserCheck, User } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { getCurrentUserContext } from "@/lib/queries/auth";

export async function UserMenu() {
  const userCtx = await getCurrentUserContext();

  if (!userCtx) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/daxil-ol"
          className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Daxil ol
        </Link>
        <Link
          href="/qeydiyyat?role=tutor"
          className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors"
        >
          Repetitor ol
        </Link>
      </div>
    );
  }

  const role = userCtx.profile?.role ?? "student_parent";
  const displayName = userCtx.profile?.full_name || userCtx.email || "Hesabım";

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {role === "admin" && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
        >
          <ShieldCheck className="h-4 w-4" />
          <span className="hidden sm:inline">Admin Panel</span>
        </Link>
      )}
      {role === "tutor" && (
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-sm font-semibold text-teal-800 hover:bg-teal-100 transition-colors"
        >
          <UserCheck className="h-4 w-4" />
          <span className="hidden sm:inline">Repetitor Paneli</span>
        </Link>
      )}
      {role === "student_parent" && (
        <span className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
          <User className="h-4 w-4 text-slate-500" />
          {displayName}
        </span>
      )}
      <form action={logoutAction}>
        <button
          type="submit"
          title="Çıxış"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-slate-500" />
          <span className="hidden sm:inline">Çıxış</span>
        </button>
      </form>
    </div>
  );
}
