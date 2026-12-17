"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeAzPhone } from "@/lib/utils/azerbaijan";
import { loginSchema, registerSchema } from "@/lib/validators/schemas";

export interface AuthActionState {
  error?: string;
  success?: string;
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      error: "Supabase bağlantısı konfiqurasiya edilməyib (.env.local faylını yoxlayın).",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Məlumatları yoxlayın." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "E-poçt və ya şifrə yanlışdır." };
  }

  const nextPath = formData.get("next");
  if (typeof nextPath === "string" && nextPath.startsWith("/")) {
    revalidatePath("/", "layout");
    redirect(nextPath);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  revalidatePath("/", "layout");

  if (profile?.role === "admin") {
    redirect("/admin");
  }
  if (profile?.role === "tutor") {
    redirect("/dashboard");
  }
  redirect("/repetitorlar");
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      error: "Supabase bağlantısı konfiqurasiya edilməyib (.env.local faylını yoxlayın).",
    };
  }

  const rawPhone = String(formData.get("phone") ?? "").trim();
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: rawPhone || undefined,
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Məlumatları yoxlayın." };
  }

  const normalizedPhone = parsed.data.phone
    ? normalizeAzPhone(parsed.data.phone)?.e164 ?? null
    : null;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
      data: {
        full_name: parsed.data.fullName,
        phone: normalizedPhone,
        role: parsed.data.role,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return { error: "Bu e-poçt ünvanı artıq qeydiyyatdan keçib." };
    }
    return { error: "Qeydiyyat zamanı xəta baş verdi. Yenidən cəhd edin." };
  }

  if (!data.session) {
    return {
      success:
        "Qeydiyyat tamamlandı! Zəhmət olmasa e-poçtunuza göndərilən təsdiq linkinə keçid edin.",
    };
  }

  revalidatePath("/", "layout");
  if (parsed.data.role === "tutor") {
    redirect("/dashboard");
  }
  redirect("/repetitorlar");
}

export async function logoutAction() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/");
}
