import { normalisasiPlat } from "@/lib/plat";
import { normalisasiNoWa } from "@/lib/telepon";

const POLA_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function uuidValid(nilai: string): boolean {
  return POLA_UUID.test(nilai);
}

export type InputPelanggan = {
  nama: string;
  no_hp: string;
  setuju_pengingat: boolean;
};

export type InputKendaraan = {
  plat: string;
  model: string | null;
};

export const MAKS_NAMA_PELANGGAN = 100;
export const MAKS_MODEL_KENDARAAN = 50;

export function validasiInputPelanggan(formData: FormData):
  | { ok: true; data: InputPelanggan }
  | { ok: false; galat: string } {
  const nama = String(formData.get("nama") ?? "").trim();
  if (!nama) {
    return { ok: false, galat: "Nama pelanggan wajib diisi." };
  }
  if (nama.length > MAKS_NAMA_PELANGGAN) {
    return {
      ok: false,
      galat: `Nama pelanggan maksimal ${MAKS_NAMA_PELANGGAN} karakter.`,
    };
  }

  const no_hp = normalisasiNoWa(String(formData.get("no_hp") ?? ""));
  if (!no_hp) {
    return {
      ok: false,
      galat: "Nomor HP tidak valid. Contoh: 0812-3456-7890.",
    };
  }

  const setuju_pengingat = formData.get("setuju_pengingat") === "on";
  return { ok: true, data: { nama, no_hp, setuju_pengingat } };
}

export function validasiInputKendaraan(formData: FormData):
  | { ok: true; data: InputKendaraan }
  | { ok: false; galat: string } {
  const plat = normalisasiPlat(String(formData.get("plat") ?? ""));
  if (!plat) {
    return {
      ok: false,
      galat: "Plat harus 3–10 huruf/angka tanpa tanda baca. Contoh: B 1234 ABC.",
    };
  }

  const modelMentah = String(formData.get("model") ?? "").trim();
  if (modelMentah.length > MAKS_MODEL_KENDARAAN) {
    return {
      ok: false,
      galat: `Merk / model maksimal ${MAKS_MODEL_KENDARAAN} karakter.`,
    };
  }
  const model = modelMentah.length > 0 ? modelMentah : null;

  return { ok: true, data: { plat, model } };
}

export function pesanGalatKendaraan(
  error: { code?: string } | null | undefined,
  plat: string,
  aksi: "simpan" | "ubah",
): string {
  if (error?.code === "23505") {
    return `Plat ${plat} sudah terdaftar di bengkel ini.`;
  }
  if (error?.code === "23503") {
    return "Pelanggan tidak ditemukan.";
  }
  return aksi === "simpan"
    ? "Gagal menambah motor. Coba lagi."
    : "Gagal memperbarui data motor. Coba lagi.";
}

export function adaBarisTerdampak(
  baris: ReadonlyArray<{ id: string }> | null | undefined,
): boolean {
  return Array.isArray(baris) && baris.length > 0;
}
