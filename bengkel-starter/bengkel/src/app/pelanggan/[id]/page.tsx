export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ambilDetailPelanggan } from "@/lib/pelanggan/data";
import DetailPelanggan from "./DetailPelanggan";

export default async function HalamanDetailPelanggan({
  params,
}: PageProps<"/pelanggan/[id]">) {
  await connection();
  const { id } = await params;
  const pelanggan = await ambilDetailPelanggan(id);
  if (!pelanggan) notFound();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <Link
        href="/pelanggan"
        className="inline-flex h-10 w-fit items-center text-sm font-medium text-neutral-600"
      >
        ← Daftar pelanggan
      </Link>

      <h1 className="text-2xl font-bold">{pelanggan.nama}</h1>

      <DetailPelanggan pelanggan={pelanggan} />
    </main>
  );
}
