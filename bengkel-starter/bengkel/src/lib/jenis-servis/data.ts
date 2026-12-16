import { wajibBengkelServer } from "@/lib/pelanggan/data";

export type JenisServisItem = {
  id: string;
  nama: string;
  interval_hari: number;
};

export async function ambilDaftarJenisServis(): Promise<{
  bengkel: { id: string; nama: string };
  daftar: JenisServisItem[];
}> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const { data, error } = await supabase
    .from("jenis_servis")
    .select("id, nama, interval_hari")
    .eq("bengkel_id", bengkel.id)
    .order("nama", { ascending: true });

  if (error) throw error;

  return {
    bengkel,
    daftar: (data ?? []) as JenisServisItem[],
  };
}
