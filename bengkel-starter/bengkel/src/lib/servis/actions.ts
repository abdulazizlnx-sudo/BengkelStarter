"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { StatusForm } from "@/lib/auth/status";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import { adaBarisTerdampak, uuidValid } from "@/lib/pelanggan/validasi";
import { validasiInputServis } from "@/lib/servis/validasi";

export async function tambahServis(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const kendaraanId = String(formData.get("kendaraan_id") ?? "");
  const jenisId = String(formData.get("jenis_id") ?? "");
  if (!uuidValid(kendaraanId) || !uuidValid(jenisId)) {
    return { galat: "Motor/jenis servis tidak ditemukan.", pesan: null };
  }

  const hasil = validasiInputServis(formData);
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const [resKendaraan, resJenis] = await Promise.all([
    supabase
      .from("kendaraan")
      .select("id")
      .eq("id", kendaraanId)
      .eq("bengkel_id", bengkel.id)
      .maybeSingle(),
    supabase
      .from("jenis_servis")
      .select("id")
      .eq("id", jenisId)
      .eq("bengkel_id", bengkel.id)
      .maybeSingle(),
  ]);

  if (resKendaraan.error || resJenis.error) {
    return { galat: "Gagal memeriksa data servis. Coba lagi.", pesan: null };
  }
  if (!resKendaraan.data || !resJenis.data) {
    return { galat: "Motor/jenis servis tidak ditemukan.", pesan: null };
  }

  const batasDuaMenit = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  let kueriDuplikat = supabase
    .from("servis")
    .select("id")
    .eq("bengkel_id", bengkel.id)
    .eq("kendaraan_id", kendaraanId)
    .eq("jenis_id", jenisId)
    .eq("tanggal", hasil.data.tanggal)
    .eq("biaya", hasil.data.biaya)
    .gte("dibuat_at", batasDuaMenit)
    .limit(1);

  if (hasil.data.km === null) {
    kueriDuplikat = kueriDuplikat.is("km", null);
  } else {
    kueriDuplikat = kueriDuplikat.eq("km", hasil.data.km);
  }

  const { data: duplikat, error: errDuplikat } = await kueriDuplikat;
  if (errDuplikat) {
    return { galat: "Gagal memeriksa duplikat servis. Coba lagi.", pesan: null };
  }
  if (duplikat && duplikat.length > 0) {
    return { galat: "Servis ini baru saja disimpan.", pesan: null };
  }

  const payload: {
    bengkel_id: string;
    kendaraan_id: string;
    jenis_id: string;
    tanggal: string;
    km: number | null;
    biaya: number;
    tanggal_berikutnya?: string;
  } = {
    bengkel_id: bengkel.id,
    kendaraan_id: kendaraanId,
    jenis_id: jenisId,
    tanggal: hasil.data.tanggal,
    km: hasil.data.km,
    biaya: hasil.data.biaya,
  };
  if (hasil.data.tanggal_berikutnya !== null) {
    payload.tanggal_berikutnya = hasil.data.tanggal_berikutnya;
  }

  const { data, error } = await supabase
    .from("servis")
    .insert(payload)
    .select("id");

  if (error) {
    return { galat: "Gagal menyimpan servis. Coba lagi.", pesan: null };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Gagal menyimpan servis. Coba lagi.", pesan: null };
  }

  revalidatePath(`/motor/${kendaraanId}`);
  redirect(`/motor/${kendaraanId}`);
}

export async function hapusServis(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const servisId = String(formData.get("servis_id") ?? "");
  const kendaraanId = String(formData.get("kendaraan_id") ?? "");
  if (!uuidValid(servisId) || !uuidValid(kendaraanId)) {
    return { galat: "Data servis tidak ditemukan.", pesan: null };
  }

  const { data, error } = await supabase
    .from("servis")
    .delete()
    .eq("id", servisId)
    .eq("kendaraan_id", kendaraanId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return { galat: "Gagal menghapus catatan servis. Coba lagi.", pesan: null };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Data servis tidak ditemukan.", pesan: null };
  }

  revalidatePath(`/motor/${kendaraanId}`);
  return { galat: null, pesan: "Catatan servis dihapus." };
}
