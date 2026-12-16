export const instant = false;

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

  const { data, error } = await supabase.from("bengkel").select("nama").maybeSingle();
  if (error) throw error;
  const bengkel = data as { nama: string } | null;
  if (!bengkel) redirect("/onboarding");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div>
        <p className="text-sm text-neutral-600">Selamat datang,</p>
        <h1 className="text-2xl font-bold">{bengkel.nama}</h1>
      </div>

      <p className="text-neutral-600">
        Fitur pengingat servis segera hadir di sini.
      </p>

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
