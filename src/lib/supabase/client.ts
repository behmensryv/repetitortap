import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createClient() {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    throw new Error(
      "Supabase konfiqurasiyası tapılmadı. .env.local faylını yoxlayın."
    );
  }
  return createBrowserClient(url, anonKey);
}
