"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { StatusForm } from "@/lib/auth/status";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import {
  adaBarisTerdampak,
  pesanGalatKendaraan,
  uuidValid,
  validasiInputKendaraan,
  validasiInputPelanggan,
} from "@/lib/pelanggan/validasi";

export async function tambahPelanggan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const hasilPelanggan = validasiInputPelanggan(formData);
  if (!hasilPelanggan.ok) {
    return { galat: hasilPelanggan.galat, pesan: null };
  }

  const hasilKendaraan = validasiInputKendaraan(formData);
  if (!hasilKendaraan.ok) {
    return { galat: hasilKendaraan.galat, pesan: null };
  }

  // Cek plat ganda lebih dulu agar tidak meninggalkan pelanggan tanpa motor.
  const { data: duplikat, error: cekError } = await supabase
    .from("kendaraan")
    .select("id")
    .eq("bengkel_id", bengkel.id)
    .eq("plat", hasilKendaraan.data.plat)
    .maybeSingle();

  if (cekError) {
    return { galat: "Gagal memeriksa data motor. Coba lagi.", pesan: null };
  }
  if (duplikat) {
    return {
      galat: `Plat ${hasilKendaraan.data.plat} sudah terdaftar di bengkel ini.`,
      pesan: null,
    };
  }

  const { data: pelangganBaru, error: errPelanggan } = await supabase
    .from("pelanggan")
    .insert({
      bengkel_id: bengkel.id,
      nama: hasilPelanggan.data.nama,
      no_hp: hasilPelanggan.data.no_hp,
      setuju_pengingat: hasilPelanggan.data.setuju_pengingat,
    })
    .select("id")
    .single();

  if (errPelanggan || !pelangganBaru) {
    return { galat: "Gagal menyimpan pelanggan. Coba lagi.", pesan: null };
  }

  const { error: errKendaraan } = await supabase.from("kendaraan").insert({
    bengkel_id: bengkel.id,
    pelanggan_id: pelangganBaru.id,
    plat: hasilKendaraan.data.plat,
    model: hasilKendaraan.data.model,
  });

  if (errKendaraan) {
    const { data: terhapus, error: errHapus } = await supabase
      .from("pelanggan")
      .delete()
      .eq("id", pelangganBaru.id)
      .eq("bengkel_id", bengkel.id)
      .select("id");
    if (errHapus || !adaBarisTerdampak(terhapus)) {
      return {
        galat:
          "Pelanggan tersimpan tapi motor gagal. Buka daftar pelanggan lalu tambah motornya.",
        pesan: null,
      };
    }
    return {
      galat: pesanGalatKendaraan(errKendaraan, hasilKendaraan.data.plat, "simpan"),
      pesan: null,
    };
  }

  revalidatePath("/pelanggan");
  redirect("/pelanggan");
}

export async function ubahPelanggan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const pelangganId = String(formData.get("pelanggan_id") ?? "");
  if (!uuidValid(pelangganId)) {
    return { galat: "Data pelanggan tidak ditemukan.", pesan: null };
  }

  const hasil = validasiInputPelanggan(formData);
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const { data, error } = await supabase
    .from("pelanggan")
    .update({
      nama: hasil.data.nama,
      no_hp: hasil.data.no_hp,
      setuju_pengingat: hasil.data.setuju_pengingat,
    })
    .eq("id", pelangganId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return { galat: "Gagal memperbarui pelanggan. Coba lagi.", pesan: null };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Data pelanggan tidak ditemukan.", pesan: null };
  }

  revalidatePath("/pelanggan");
  revalidatePath(`/pelanggan/${pelangganId}`);
  return { galat: null, pesan: "Data pelanggan disimpan." };
}

export async function hapusPelanggan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const pelangganId = String(formData.get("pelanggan_id") ?? "");
  if (!uuidValid(pelangganId)) {
    return { galat: "Data pelanggan tidak ditemukan.", pesan: null };
  }

  const { data, error } = await supabase
    .from("pelanggan")
    .delete()
    .eq("id", pelangganId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return { galat: "Gagal menghapus pelanggan. Coba lagi.", pesan: null };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Data pelanggan tidak ditemukan.", pesan: null };
  }

  revalidatePath("/pelanggan");
  redirect("/pelanggan");
}

export async function tambahKendaraan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const pelangganId = String(formData.get("pelanggan_id") ?? "");
  if (!uuidValid(pelangganId)) {
    return { galat: "Pelanggan tidak ditemukan.", pesan: null };
  }

  const hasil = validasiInputKendaraan(formData);
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const { data, error } = await supabase
    .from("kendaraan")
    .insert({
      bengkel_id: bengkel.id,
      pelanggan_id: pelangganId,
      plat: hasil.data.plat,
      model: hasil.data.model,
    })
    .select("id");

  if (error) {
    return {
      galat: pesanGalatKendaraan(error, hasil.data.plat, "simpan"),
      pesan: null,
    };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Gagal menambah motor. Coba lagi.", pesan: null };
  }

  revalidatePath("/pelanggan");
  revalidatePath(`/pelanggan/${pelangganId}`);
  return { galat: null, pesan: `Motor ${hasil.data.plat} ditambahkan.` };
}

export async function ubahKendaraan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const kendaraanId = String(formData.get("kendaraan_id") ?? "");
  const pelangganId = String(formData.get("pelanggan_id") ?? "");
  if (!uuidValid(kendaraanId) || !uuidValid(pelangganId)) {
    return { galat: "Data motor tidak ditemukan.", pesan: null };
  }

  const hasil = validasiInputKendaraan(formData);
  if (!hasil.ok) {
    return { galat: hasil.galat, pesan: null };
  }

  const { data, error } = await supabase
    .from("kendaraan")
    .update({
      plat: hasil.data.plat,
      model: hasil.data.model,
    })
    .eq("id", kendaraanId)
    .eq("pelanggan_id", pelangganId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return {
      galat: pesanGalatKendaraan(error, hasil.data.plat, "ubah"),
      pesan: null,
    };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Data motor tidak ditemukan.", pesan: null };
  }

  revalidatePath("/pelanggan");
  revalidatePath(`/pelanggan/${pelangganId}`);
  return { galat: null, pesan: `Data motor ${hasil.data.plat} disimpan.` };
}

export async function hapusKendaraan(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const kendaraanId = String(formData.get("kendaraan_id") ?? "");
  const pelangganId = String(formData.get("pelanggan_id") ?? "");
  if (!uuidValid(kendaraanId) || !uuidValid(pelangganId)) {
    return { galat: "Data motor tidak ditemukan.", pesan: null };
  }

  const { data, error } = await supabase
    .from("kendaraan")
    .delete()
    .eq("id", kendaraanId)
    .eq("pelanggan_id", pelangganId)
    .eq("bengkel_id", bengkel.id)
    .select("id");

  if (error) {
    return { galat: "Gagal menghapus motor. Coba lagi.", pesan: null };
  }
  if (!adaBarisTerdampak(data)) {
    return { galat: "Data motor tidak ditemukan.", pesan: null };
  }

  revalidatePath("/pelanggan");
  revalidatePath(`/pelanggan/${pelangganId}`);
  return { galat: null, pesan: "Motor dihapus." };
}
