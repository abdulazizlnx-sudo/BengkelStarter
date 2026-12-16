"use server";

import { revalidatePath } from "next/cache";
import type { StatusForm } from "@/lib/auth/status";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import { adaBarisTerdampak, uuidValid } from "@/lib/pelanggan/validasi";

export async function tandaiTerkirim(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const servisId = String(formData.get("servis_id") ?? "");
  if (!uuidValid(servisId)) {
    return { galat: "Servis tidak ditemukan.", pesan: null };
  }

  // 1) Cek apakah sudah ada baris pengingat (idempotent untuk dobel tap).
  const { data: sudahAda, error: errCekAda } = await supabase
    .from("pengingat")
    .select("id")
    .eq("servis_id", servisId)
    .eq("bengkel_id", bengkel.id)
    .maybeSingle();

  if (errCekAda) {
    return {
      galat: "Gagal memeriksa status pengingat. Coba lagi.",
      pesan: null,
    };
  }
  if (sudahAda) {
    revalidatePath("/pengingat");
    revalidatePath("/");
    return { galat: null, pesan: "Sudah ditandai terkirim." };
  }

  // 2) Pastikan servis masih ada di view perlu_diingatkan.
  const { data: masihPerlu, error: errCekView } = await supabase
    .from("perlu_diingatkan")
    .select("servis_id")
    .eq("servis_id", servisId)
    .eq("bengkel_id", bengkel.id)
    .maybeSingle();

  if (errCekView) {
    return {
      galat: "Gagal memeriksa daftar pengingat. Coba lagi.",
      pesan: null,
    };
  }
  if (!masihPerlu) {
    return { galat: "Servis ini tidak perlu diingatkan.", pesan: null };
  }

  // 3) Insert ke pengingat; kode 23505 (balapan tap) dianggap sukses.
  const { data, error } = await supabase
    .from("pengingat")
    .insert({
      bengkel_id: bengkel.id,
      servis_id: servisId,
    })
    .select("id");

  if (error) {
    if (error.code === "23505") {
      revalidatePath("/pengingat");
      revalidatePath("/");
      return { galat: null, pesan: "Sudah ditandai terkirim." };
    }
    return {
      galat: "Gagal menandai pengingat terkirim. Coba lagi.",
      pesan: null,
    };
  }
  if (!adaBarisTerdampak(data)) {
    return {
      galat: "Gagal menandai pengingat terkirim. Coba lagi.",
      pesan: null,
    };
  }

  revalidatePath("/pengingat");
  revalidatePath("/");
  return { galat: null, pesan: "Sudah ditandai terkirim." };
}
