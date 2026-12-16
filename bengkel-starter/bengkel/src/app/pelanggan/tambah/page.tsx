export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { wajibBengkelServer } from "@/lib/pelanggan/data";
import FormTambahPelanggan from "./FormTambahPelanggan";

export default async function HalamanTambahPelanggan() {
  await connection();
  await wajibBengkelServer();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <Link
        href="/pelanggan"
        className="inline-flex h-10 w-fit items-center text-sm font-medium text-neutral-600"
      >
        ← Daftar pelanggan
      </Link>

      <div>
        <h1 className="text-2xl font-bold">Tambah pelanggan</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Isi data pelanggan dan motor pertamanya.
        </p>
      </div>

      <FormTambahPelanggan />
    </main>
  );
}
