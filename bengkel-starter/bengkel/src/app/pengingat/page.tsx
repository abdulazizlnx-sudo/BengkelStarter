export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { ambilDaftarPengingat } from "@/lib/pengingat/data";
import { hariIniWib } from "@/lib/servis/validasi";
import DaftarPengingat from "./DaftarPengingat";

export default async function HalamanPengingat() {
  await connection();
  const { bengkel, daftar } = await ambilDaftarPengingat();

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
        <h1 className="text-2xl font-bold">Perlu diingatkan</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Tap Kirim WA untuk membuka WhatsApp dan kirim sendiri, lalu tap Sudah
          dikirim.
        </p>
      </div>

      <DaftarPengingat
        daftar={daftar}
        namaBengkel={bengkel.nama}
        hariIni={hariIniWib()}
      />
    </main>
  );
}
