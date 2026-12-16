export const instant = false;

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { buatClientSupabaseServer } from "@/lib/supabase/server";
import FormOnboarding from "./FormOnboarding";

export default async function HalamanOnboarding() {
  await connection();
  const supabase = await buatClientSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data, error } = await supabase.from("bengkel").select("id").maybeSingle();
  if (error) throw error;
  if (data as { id: string } | null) redirect("/");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold">Data bengkel</h1>
        <p className="mt-1 text-neutral-600">
          Isi sekali saja. Nama dan nomor WA ini dipakai di pesan pengingat.
        </p>
      </div>

      <FormOnboarding />
    </main>
  );
}
