export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { keluar } from "@/lib/auth/actions";
import { buatClientSupabaseServer } from "@/lib/supabase/server";

export default async function Home() {
  await connection();
  const supabase = await buatClientSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data, error } = await supabase
    .from("bengkel")
    .select("id, nama")
    .maybeSingle();
  if (error) throw error;
  const bengkel = data as { id: string; nama: string } | null;
  if (!bengkel) redirect("/onboarding");

  const { count, error: errCount } = await supabase
    .from("perlu_diingatkan")
    .select("servis_id", { count: "exact", head: true })
    .eq("bengkel_id", bengkel.id);
  if (errCount) throw errCount;
  const jumlahPengingat = count ?? 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div>
        <p className="text-sm text-neutral-600">Selamat datang,</p>
        <h1 className="text-2xl font-bold">{bengkel.nama}</h1>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href="/pengingat"
          className="flex h-14 w-full items-center justify-center rounded-xl bg-emerald-700 text-base font-semibold text-white"
        >
          {jumlahPengingat > 0
            ? `Perlu Diingatkan (${jumlahPengingat})`
            : "Perlu Diingatkan"}
        </Link>
        <Link
          href="/servis/baru"
          className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
        >
          Input Servis
        </Link>
        <Link
          href="/pelanggan"
          className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
        >
          Pelanggan &amp; Motor
        </Link>
        <Link
          href="/jenis-servis"
          className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
        >
          Jenis Servis
        </Link>
        <Link
          href="/rekap"
          className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
        >
          Rekap Hari Ini
        </Link>
      </div>

      <form action={keluar}>
        <button
          type="submit"
          className="h-14 w-full rounded-xl border border-neutral-300 text-base font-semibold"
        >
          Keluar
        </button>
      </form>
    </main>
  );
}
