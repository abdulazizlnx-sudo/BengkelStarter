import { describe, expect, it } from "vitest";
import { bacaEnvSupabase } from "./env";

describe("bacaEnvSupabase", () => {
  it("mengembalikan url dan anon key", () => {
    expect(
      bacaEnvSupabase({
        NEXT_PUBLIC_SUPABASE_URL: "https://contoh.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-palsu",
      }),
    ).toEqual({
      url: "https://contoh.supabase.co",
      anonKey: "anon-key-palsu",
    });
  });

  it("melempar error kalau url kosong", () => {
    expect(() =>
      bacaEnvSupabase({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-palsu" }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("melempar error kalau anon key kosong", () => {
    expect(() =>
      bacaEnvSupabase({ NEXT_PUBLIC_SUPABASE_URL: "https://contoh.supabase.co" }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  });
});
