import type { JenisServisItem } from "@/lib/jenis-servis/data";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import { uuidValid } from "@/lib/pelanggan/validasi";
import { bersihkanKueriPlat } from "@/lib/servis/validasi";

export type KendaraanRingkas = {
  id: string;
  pelanggan_id: string;
  plat: string;
  model: string | null;
  pelanggan_nama: string;
};

export type RiwayatServisItem = {
  id: string;
  tanggal: string;
  km: number | null;
  biaya: number;
  tanggal_berikutnya: string;
  jenis_nama: string;
};

function ambilNamaRelasi(
  rel: { nama: string } | Array<{ nama: string }> | null | undefined,
  cadangan: string,
): string {
  if (!rel) return cadangan;
  if (Array.isArray(rel)) return rel[0]?.nama ?? cadangan;
  return rel.nama ?? cadangan;
}

export async function cariKendaraanUntukServis(kueri: string): Promise<{
  kueriBersih: string;
  hasil: KendaraanRingkas[];
}> {
  const { supabase, bengkel } = await wajibBengkelServer();
  const kueriBersih = bersihkanKueriPlat(kueri);

  let query = supabase
    .from("kendaraan")
    .select("id, pelanggan_id, plat, model, pelanggan(nama)")
    .eq("bengkel_id", bengkel.id);

  if (kueriBersih) {
    query = query.ilike("plat", `%${kueriBersih}%`);
  }

  const { data, error } = await query
    .order("plat", { ascending: true })
    .limit(10);

  if (error) throw error;

  const hasil: KendaraanRingkas[] = (
    (data ?? []) as Array<{
      id: string;
      pelanggan_id: string;
      plat: string;
      model: string | null;
      pelanggan: { nama: string } | Array<{ nama: string }> | null;
    }>
  ).map((row) => ({
    id: row.id,
    pelanggan_id: row.pelanggan_id,
    plat: row.plat,
    model: row.model,
    pelanggan_nama: ambilNamaRelasi(row.pelanggan, "-"),
  }));

  return { kueriBersih, hasil };
}

export async function ambilDataFormServis(kendaraanId: string): Promise<{
  kendaraan: KendaraanRingkas | null;
  daftarJenis: JenisServisItem[];
}> {
  const { supabase, bengkel } = await wajibBengkelServer();
  if (!uuidValid(kendaraanId)) {
    return { kendaraan: null, daftarJenis: [] };
  }

  const [resKendaraan, resJenis] = await Promise.all([
    supabase
      .from("kendaraan")
      .select("id, pelanggan_id, plat, model, pelanggan(nama)")
      .eq("id", kendaraanId)
      .eq("bengkel_id", bengkel.id)
      .maybeSingle(),
    supabase
      .from("jenis_servis")
      .select("id, nama, interval_hari")
      .eq("bengkel_id", bengkel.id)
      .order("nama", { ascending: true }),
  ]);

  if (resKendaraan.error) throw resKendaraan.error;
  if (resJenis.error) throw resJenis.error;
  if (!resKendaraan.data) {
    return { kendaraan: null, daftarJenis: [] };
  }

  const k = resKendaraan.data as {
    id: string;
    pelanggan_id: string;
    plat: string;
    model: string | null;
    pelanggan: { nama: string } | Array<{ nama: string }> | null;
  };

  return {
    kendaraan: {
      id: k.id,
      pelanggan_id: k.pelanggan_id,
      plat: k.plat,
      model: k.model,
      pelanggan_nama: ambilNamaRelasi(k.pelanggan, "-"),
    },
    daftarJenis: (resJenis.data ?? []) as JenisServisItem[],
  };
}

export async function ambilDetailMotorDanRiwayat(
  kendaraanId: string,
): Promise<{
  kendaraan: KendaraanRingkas;
  riwayat: RiwayatServisItem[];
} | null> {
  const { supabase, bengkel } = await wajibBengkelServer();
  if (!uuidValid(kendaraanId)) return null;

  const [resKendaraan, resServis] = await Promise.all([
    supabase
      .from("kendaraan")
      .select("id, pelanggan_id, plat, model, pelanggan(nama)")
      .eq("id", kendaraanId)
      .eq("bengkel_id", bengkel.id)
      .maybeSingle(),
    supabase
      .from("servis")
      .select(
        "id, tanggal, km, biaya, tanggal_berikutnya, dibuat_at, jenis_servis(nama)",
      )
      .eq("kendaraan_id", kendaraanId)
      .eq("bengkel_id", bengkel.id)
      .order("tanggal", { ascending: false })
      .order("dibuat_at", { ascending: false })
      .limit(50),
  ]);

  if (resKendaraan.error) throw resKendaraan.error;
  if (resServis.error) throw resServis.error;
  if (!resKendaraan.data) return null;

  const k = resKendaraan.data as {
    id: string;
    pelanggan_id: string;
    plat: string;
    model: string | null;
    pelanggan: { nama: string } | Array<{ nama: string }> | null;
  };

  const riwayat: RiwayatServisItem[] = (
    (resServis.data ?? []) as Array<{
      id: string;
      tanggal: string;
      km: number | null;
      biaya: number;
      tanggal_berikutnya: string;
      jenis_servis: { nama: string } | Array<{ nama: string }> | null;
    }>
  ).map((row) => ({
    id: row.id,
    tanggal: row.tanggal,
    km: row.km,
    biaya: row.biaya,
    tanggal_berikutnya: row.tanggal_berikutnya,
    jenis_nama: ambilNamaRelasi(row.jenis_servis, "Servis"),
  }));

  return {
    kendaraan: {
      id: k.id,
      pelanggan_id: k.pelanggan_id,
      plat: k.plat,
      model: k.model,
      pelanggan_nama: ambilNamaRelasi(k.pelanggan, "-"),
    },
    riwayat,
  };
}
