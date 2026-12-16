export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { ambilDaftarPelanggan } from "@/lib/pelanggan/data";
import DaftarPelanggan from "./DaftarPelanggan";

export default async function HalamanPelanggan() {
  await connection();
  const { bengkel, daftar } = await ambilDaftarPelanggan();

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

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Pelanggan</h1>
        <Link
          href="/pelanggan/tambah"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white"
        >
          + Tambah
        </Link>
      </div>

      <DaftarPelanggan daftar={daftar} />
    </main>
  );
}
