import { wajibBengkelServer } from "@/lib/pelanggan/data";

export type PengingatItem = {
  servis_id: string;
  nama: string;
  no_hp: string;
  plat: string;
  jenis: string;
  tanggal_berikutnya: string;
};

export async function ambilDaftarPengingat(): Promise<{
  bengkel: { id: string; nama: string };
  daftar: PengingatItem[];
}> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const { data, error } = await supabase
    .from("perlu_diingatkan")
    .select("servis_id, nama, no_hp, plat, jenis, tanggal_berikutnya")
    .eq("bengkel_id", bengkel.id)
    .order("tanggal_berikutnya", { ascending: true })
    .limit(100);

  if (error) throw error;

  return {
    bengkel,
    daftar: (data ?? []) as PengingatItem[],
  };
}
