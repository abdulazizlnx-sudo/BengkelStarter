import { redirect } from "next/navigation";
import { uuidValid } from "@/lib/pelanggan/validasi";
import { buatClientSupabaseServer } from "@/lib/supabase/server";

export type KendaraanItem = {
  id: string;
  pelanggan_id: string;
  plat: string;
  model: string | null;
};

export type PelangganDenganKendaraan = {
  id: string;
  nama: string;
  no_hp: string;
  setuju_pengingat: boolean;
  dibuat_at: string;
  kendaraan: KendaraanItem[];
};

export async function wajibBengkelServer() {
  const supabase = await buatClientSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/masuk");
  }

  const { data, error } = await supabase
    .from("bengkel")
    .select("id, nama")
    .maybeSingle();
  if (error) throw error;

  const bengkel = data as { id: string; nama: string } | null;
  if (!bengkel) {
    redirect("/onboarding");
  }

  return { supabase, bengkel };
}

export async function ambilDaftarPelanggan(): Promise<{
  bengkel: { id: string; nama: string };
  daftar: PelangganDenganKendaraan[];
}> {
  const { supabase, bengkel } = await wajibBengkelServer();

  const [resPelanggan, resKendaraan] = await Promise.all([
    supabase
      .from("pelanggan")
      .select("id, nama, no_hp, setuju_pengingat, dibuat_at")
      .eq("bengkel_id", bengkel.id)
      .order("dibuat_at", { ascending: false }),
    supabase
      .from("kendaraan")
      .select("id, pelanggan_id, plat, model")
      .eq("bengkel_id", bengkel.id)
      .order("plat", { ascending: true }),
  ]);

  if (resPelanggan.error) throw resPelanggan.error;
  if (resKendaraan.error) throw resKendaraan.error;

  const kendaraanPerPelanggan = new Map<string, KendaraanItem[]>();
  for (const k of (resKendaraan.data ?? []) as KendaraanItem[]) {
    const daftarMotor = kendaraanPerPelanggan.get(k.pelanggan_id) ?? [];
    daftarMotor.push(k);
    kendaraanPerPelanggan.set(k.pelanggan_id, daftarMotor);
  }

  const daftar: PelangganDenganKendaraan[] = (
    (resPelanggan.data ?? []) as Array<{
      id: string;
      nama: string;
      no_hp: string;
      setuju_pengingat: boolean;
      dibuat_at: string;
    }>
  ).map((p) => ({
    ...p,
    kendaraan: kendaraanPerPelanggan.get(p.id) ?? [],
  }));

  return { bengkel, daftar };
}

export async function ambilDetailPelanggan(
  pelangganId: string,
): Promise<PelangganDenganKendaraan | null> {
  const { supabase, bengkel } = await wajibBengkelServer();
  if (!uuidValid(pelangganId)) return null;

  const [resPelanggan, resKendaraan] = await Promise.all([
    supabase
      .from("pelanggan")
      .select("id, nama, no_hp, setuju_pengingat, dibuat_at")
      .eq("id", pelangganId)
      .eq("bengkel_id", bengkel.id)
      .maybeSingle(),
    supabase
      .from("kendaraan")
      .select("id, pelanggan_id, plat, model")
      .eq("pelanggan_id", pelangganId)
      .eq("bengkel_id", bengkel.id)
      .order("plat", { ascending: true }),
  ]);

  if (resPelanggan.error) throw resPelanggan.error;
  if (resKendaraan.error) throw resKendaraan.error;
  if (!resPelanggan.data) return null;

  const pelanggan = resPelanggan.data as {
    id: string;
    nama: string;
    no_hp: string;
    setuju_pengingat: boolean;
    dibuat_at: string;
  };

  return {
    ...pelanggan,
    kendaraan: (resKendaraan.data ?? []) as KendaraanItem[],
  };
}
