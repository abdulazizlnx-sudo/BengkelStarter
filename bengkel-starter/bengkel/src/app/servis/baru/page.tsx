export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import {
  ambilDataFormServis,
  cariKendaraanUntukServis,
} from "@/lib/servis/data";
import { hariIniWib } from "@/lib/servis/validasi";
import FormTambahServis from "./FormTambahServis";

export default async function HalamanInputServis({
  searchParams,
}: PageProps<"/servis/baru">) {
  await connection();
  const sp = await searchParams;
  const kendaraanParam = typeof sp.kendaraan === "string" ? sp.kendaraan : "";
  const qParam = typeof sp.q === "string" ? sp.q : "";

  if (kendaraanParam) {
    const { kendaraan, daftarJenis } = await ambilDataFormServis(
      kendaraanParam,
    );

    if (!kendaraan) {
      return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
          <Link
            href="/servis/baru"
            className="inline-flex h-10 w-fit items-center text-sm font-medium text-neutral-600"
          >
            ← Cari plat motor
          </Link>
          <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            Motor tidak ditemukan.
          </p>
        </main>
      );
    }

    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/motor/${kendaraan.id}`}
            className="inline-flex h-10 items-center text-sm font-medium text-neutral-600"
          >
            ← Riwayat {kendaraan.plat}
          </Link>
          <Link
            href="/servis/baru"
            className="inline-flex h-10 items-center text-sm font-medium text-neutral-600"
          >
            Ganti motor
          </Link>
        </div>

        <div className="rounded-2xl border border-neutral-200 p-4">
          <h1 className="text-2xl font-bold">{kendaraan.plat}</h1>
          <p className="text-sm text-neutral-600">
            {kendaraan.model ?? "Tanpa keterangan model"} ·{" "}
            {kendaraan.pelanggan_nama}
          </p>
        </div>

        {daftarJenis.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-5 text-center">
            <p className="text-sm text-neutral-700">
              Belum ada jenis servis. Tambahkan minimal satu jenis servis dulu.
            </p>
            <Link
              href="/jenis-servis"
              className="mt-3 inline-flex h-12 items-center justify-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white"
            >
              Buka Jenis Servis
            </Link>
          </div>
        ) : (
          <FormTambahServis
            kendaraan={kendaraan}
            daftarJenis={daftarJenis}
            hariIni={hariIniWib()}
          />
        )}
      </main>
    );
  }

  const { kueriBersih, hasil } = await cariKendaraanUntukServis(qParam);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 py-6">
      <Link
        href="/"
        className="inline-flex h-10 w-fit items-center text-sm font-medium text-neutral-600"
      >
        ← Beranda
      </Link>

      <div>
        <h1 className="text-2xl font-bold">Input servis</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Cari plat motor yang diservis.
        </p>
      </div>

      <form method="GET" action="/servis/baru" className="flex gap-2">
        <input
          name="q"
          type="search"
          defaultValue={qParam}
          autoCapitalize="characters"
          placeholder="Cari plat, misal B 1234"
          aria-label="Cari plat motor"
          className="h-14 flex-1 rounded-xl border border-neutral-300 px-4 text-base uppercase"
        />
        <button
          type="submit"
          className="h-14 shrink-0 rounded-xl bg-neutral-900 px-5 text-base font-semibold text-white"
        >
          Cari
        </button>
      </form>

      {hasil.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center">
          <p className="text-sm text-neutral-700">
            {kueriBersih
              ? `Tidak ada motor dengan plat "${kueriBersih}".`
              : "Belum ada motor terdaftar."}
          </p>
          <Link
            href="/pelanggan/tambah"
            className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white"
          >
            + Tambah pelanggan &amp; motor
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {hasil.map((k) => (
            <li key={k.id}>
              <Link
                href={`/servis/baru?kendaraan=${k.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-4 active:bg-neutral-50"
              >
                <div>
                  <p className="text-base font-bold text-neutral-900">
                    {k.plat}
                  </p>
                  <p className="text-sm text-neutral-600">
                    {k.model ?? "Tanpa keterangan model"} · {k.pelanggan_nama}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-neutral-800">
                  Pilih →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
