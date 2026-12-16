import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { bacaEnvSupabase } from "./env";

/** Supabase client untuk dipakai di Server Component, Route Handler, atau Server Action. */
export async function buatClientSupabaseServer() {
  const cookieStore = await cookies();
  const { url, anonKey } = bacaEnvSupabase();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component tidak bisa menulis cookie; abaikan.
          // Refresh session ditangani di middleware/route handler.
        }
      },
    },
  });
}
