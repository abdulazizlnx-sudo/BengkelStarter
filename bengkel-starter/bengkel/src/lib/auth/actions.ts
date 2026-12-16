"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { buatClientSupabaseServer } from "@/lib/supabase/server";
import { normalisasiNoWa } from "@/lib/telepon";
import { pesanGalatAuth } from "./pesan";
import type { StatusForm } from "./status";
import { emailValid, PANJANG_PASSWORD_MINIMAL } from "./validasi";

async function ambilAsal(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;

  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return "";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function masuk(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!emailValid(email)) {
    return { galat: "Format email tidak valid.", pesan: null };
  }
  if (!password) {
    return { galat: "Password wajib diisi.", pesan: null };
  }

  const supabase = await buatClientSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { galat: pesanGalatAuth(error), pesan: null };
  }

  redirect("/");
}

export async function daftar(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!emailValid(email)) {
    return { galat: "Format email tidak valid.", pesan: null };
  }
  if (password.length < PANJANG_PASSWORD_MINIMAL) {
    return {
      galat: `Password minimal ${PANJANG_PASSWORD_MINIMAL} karakter.`,
      pesan: null,
    };
  }

  const asal = await ambilAsal();
  const supabase = await buatClientSupabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${asal}/auth/konfirmasi?next=/onboarding`,
    },
  });
  if (error) {
    return { galat: pesanGalatAuth(error), pesan: null };
  }

  // Kalau konfirmasi email dimatikan di Supabase, sesi langsung aktif.
  if (data.session) {
    redirect("/onboarding");
  }

  return {
    galat: null,
    pesan:
      "Pendaftaran berhasil. Cek email kamu untuk konfirmasi, lalu masuk.",
  };
}

export async function keluar(): Promise<void> {
  const supabase = await buatClientSupabaseServer();
  await supabase.auth.signOut();
  redirect("/masuk");
}

export async function simpanBengkel(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const nama = String(formData.get("nama") ?? "").trim();
  const noWaInput = String(formData.get("no_wa") ?? "");

  if (!nama) {
    return { galat: "Nama bengkel wajib diisi.", pesan: null };
  }
  const no_wa = normalisasiNoWa(noWaInput);
  if (!no_wa) {
    return {
      galat: "Nomor WA tidak valid. Contoh: 0812-3456-7890.",
      pesan: null,
    };
  }

  const supabase = await buatClientSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/masuk");
  }

  const { error } = await supabase.rpc("buat_bengkel", {
    p_nama: nama,
    p_no_wa: no_wa,
  });
  if (error) {
    // Sudah punya bengkel (unique pemilik_id): lanjut ke beranda.
    if (error.code === "23505") {
      redirect("/");
    }
    return { galat: "Gagal menyimpan data bengkel. Coba lagi.", pesan: null };
  }

  redirect("/");
}
