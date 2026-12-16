import { wajibBengkelServer } from "@/lib/pelanggan/data";
import { ringkasRekap } from "@/lib/rekap/hitung";

export type RekapServisItem = {
  id: string;
  kendaraan_id: string;
  plat: string;
  jenis_nama: string;
  biaya: number;
  dibuat_at: string;
};

export type HasilRekapHariIni = {
  bengkel: { id: string; nama: string };
  jumlah: number;
  total: number;
  daftar: RekapServisItem[];
};

const MAKS_TAMPIL_DAFTAR = 50;

function ambilPlatRelasi(
  rel: { plat: string } | Array<{ plat: string }> | null | undefined,
): string {
  if (!rel) return "-";
  if (Array.isArray(rel)) return rel[0]?.plat ?? "-";
  return rel.plat ?? "-";
}

function ambilNamaRelasi(
  rel: { nama: string } | Array<{ nama: string }> | null | undefined,
): string {
  if (!rel) return "Servis";
  if (Array.isArray(rel)) return rel[0]?.nama ?? "Servis";
  return rel.nama ?? "Servis";
}

export async function ambilRekapHariIni(
  hariIni: string,
): Promise<HasilRekapHariIni> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const { data, count, error } = await supabase
    .from("servis")
    .select(
      "id, kendaraan_id, biaya, dibuat_at, kendaraan(plat), jenis_servis(nama)",
      { count: "exact" },
    )
    .eq("bengkel_id", bengkel.id)
    .eq("tanggal", hariIni)
    .order("dibuat_at", { ascending: false })
    .range(0, 999);

  if (error) throw error;

  const baris = (data ?? []) as Array<{
    id: string;
    kendaraan_id: string;
    biaya: number;
    dibuat_at: string;
    kendaraan: { plat: string } | Array<{ plat: string }> | null;
    jenis_servis: { nama: string } | Array<{ nama: string }> | null;
  }>;

  if (count !== null && count > baris.length) {
    throw new Error("Jumlah servis hari ini melebihi batas pengambilan rekap.");
  }

  const { jumlah, total } = ringkasRekap(baris);

  const daftar: RekapServisItem[] = baris
    .slice(0, MAKS_TAMPIL_DAFTAR)
    .map((row) => ({
      id: row.id,
      kendaraan_id: row.kendaraan_id,
      plat: ambilPlatRelasi(row.kendaraan),
      jenis_nama: ambilNamaRelasi(row.jenis_servis),
      biaya: row.biaya,
      dibuat_at: row.dibuat_at,
    }));

  return {
    bengkel,
    jumlah,
    total,
    daftar,
  };
}
