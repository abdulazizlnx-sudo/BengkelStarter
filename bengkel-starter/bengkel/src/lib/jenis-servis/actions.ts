"use server";

import { revalidatePath } from "next/cache";
import type { StatusForm } from "@/lib/auth/status";
import {
  namaJenisSudahAda,
  pesanGalatJenisServis,
  validasiIntervalHari,
  validasiTambahJenis,
} from "@/lib/jenis-servis/validasi";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import { adaBarisTerdampak, uuidValid } from "@/lib/pelanggan/validasi";

export async function tambahJenis(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const hasil = validasiTambahJenis(formData);
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const { data: daftarAda, error: cekError } = await supabase
    .from("jenis_servis")
    .select("nama")
    .eq("bengkel_id", bengkel.id);

  if (cekError) {
    return { galat: "Gagal memeriksa jenis servis. Coba lagi.", pesan: null };
  }

  const daftarNama = ((daftarAda ?? []) as Array<{ nama: string }>).map(
    (item) => item.nama,
  );
  if (namaJenisSudahAda(daftarNama, hasil.data.nama)) {
    return {
      galat: `Jenis servis ${hasil.data.nama} sudah ada.`,
      pesan: null,
    };
  }

  const { data, error } = await supabase
    .from("jenis_servis")
    .insert({
      bengkel_id: bengkel.id,
      nama: hasil.data.nama,
      interval_hari: hasil.data.interval_hari,
    })
    .select("id");

  if (error) {
    return {
      galat: pesanGalatJenisServis(error, hasil.data.nama),
      pesan: null,
    };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Gagal menambah jenis servis. Coba lagi.", pesan: null };
  }

  revalidatePath("/jenis-servis");
  return {
    galat: null,
    pesan: `Jenis servis ${hasil.data.nama} ditambahkan.`,
  };
}

export async function ubahIntervalJenis(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const jenisId = String(formData.get("jenis_id") ?? "");
  if (!uuidValid(jenisId)) {
    return { galat: "Jenis servis tidak ditemukan.", pesan: null };
  }

  const hasil = validasiIntervalHari(
    String(formData.get("interval_hari") ?? ""),
  );
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const { data, error } = await supabase
    .from("jenis_servis")
    .update({ interval_hari: hasil.interval_hari })
    .eq("id", jenisId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return {
      galat: "Gagal memperbarui interval servis. Coba lagi.",
      pesan: null,
    };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Jenis servis tidak ditemukan.", pesan: null };
  }

  revalidatePath("/jenis-servis");
  return { galat: null, pesan: "Interval servis disimpan." };
}
