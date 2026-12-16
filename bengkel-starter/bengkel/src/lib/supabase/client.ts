import { createBrowserClient } from "@supabase/ssr";
import { bacaEnvSupabase } from "./env";

/** Supabase client untuk dipakai di Client Component. */
export function buatClientSupabase() {
  const { url, anonKey } = bacaEnvSupabase();
  return createBrowserClient(url, anonKey);
}
