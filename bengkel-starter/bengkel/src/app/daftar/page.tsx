export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { buatClientSupabaseServer } from "@/lib/supabase/server";
import FormDaftar from "./FormDaftar";

export default async function HalamanDaftar() {
  await connection();
  const supabase = await buatClientSupabaseServer();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold">Daftar</h1>
        <p className="mt-1 text-neutral-600">Buat akun pemilik bengkel.</p>
      </div>

      <FormDaftar />

      <p className="text-center text-sm text-neutral-600">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-semibold text-neutral-900 underline">
          Masuk
        </Link>
      </p>
    </main>
  );
}
