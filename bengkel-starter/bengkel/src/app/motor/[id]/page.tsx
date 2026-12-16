export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ambilDetailMotorDanRiwayat } from "@/lib/servis/data";
import DaftarRiwayatServis from "./DaftarRiwayatServis";

export default async function HalamanRiwayatMotor({
  params,
}: PageProps<"/motor/[id]">) {
  await connection();
  const { id } = await params;
  const detail = await ambilDetailMotorDanRiwayat(id);
  if (!detail) notFound();

  const { kendaraan, riwayat } = detail;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/pelanggan/${kendaraan.pelanggan_id}`}
          className="inline-flex h-10 items-center text-sm font-medium text-neutral-600"
        >
          ← {kendaraan.pelanggan_nama}
        </Link>
        <Link
          href="/servis/baru"
          className="inline-flex h-10 items-center text-sm font-medium text-neutral-600"
        >
          Cari plat lain
        </Link>
      </div>

      <div className="rounded-2xl border border-neutral-200 p-4">
        <h1 className="text-2xl font-bold">{kendaraan.plat}</h1>
        <p className="text-sm text-neutral-600">
          {kendaraan.model ?? "Tanpa keterangan model"}
        </p>
        <p className="mt-1 text-sm text-neutral-700">
          Pemilik:{" "}
          <Link
            href={`/pelanggan/${kendaraan.pelanggan_id}`}
            className="font-medium underline"
          >
            {kendaraan.pelanggan_nama}
          </Link>
        </p>
      </div>

      <Link
        href={`/servis/baru?kendaraan=${kendaraan.id}`}
        className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
      >
        Input servis
      </Link>

      <DaftarRiwayatServis kendaraanId={kendaraan.id} riwayat={riwayat} />
    </main>
  );
}
