export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { buatClientSupabaseServer } from "@/lib/supabase/server";
import FormMasuk from "./FormMasuk";

export default async function HalamanMasuk({
  searchParams,
}: {
  searchParams: Promise<{ galat?: string }>;
}) {
  await connection();
  const supabase = await buatClientSupabaseServer();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/");

  const { galat } = await searchParams;
  const pesanAwal =
    galat === "konfirmasi"
      ? "Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Coba masuk atau daftar ulang."
      : null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold">Masuk</h1>
        <p className="mt-1 text-neutral-600">Pengingat Servis Bengkel</p>
      </div>

      <FormMasuk pesanAwal={pesanAwal} />

      <p className="text-center text-sm text-neutral-600">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-neutral-900 underline">
          Daftar
        </Link>
      </p>
    </main>
  );
}
