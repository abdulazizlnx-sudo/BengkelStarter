export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { ambilDaftarJenisServis } from "@/lib/jenis-servis/data";
import DaftarJenisServis from "./DaftarJenisServis";

export default async function HalamanJenisServis() {
  await connection();
  const { bengkel, daftar } = await ambilDaftarJenisServis();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center text-sm font-medium text-neutral-600"
        >
          ← Beranda
        </Link>
        <span className="truncate text-sm text-neutral-500">{bengkel.nama}</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold">Jenis servis</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Perubahan interval hanya berlaku untuk servis baru.
        </p>
      </div>

      <DaftarJenisServis daftar={daftar} />
    </main>
  );
}
