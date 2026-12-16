export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { ambilRekapHariIni } from "@/lib/rekap/data";
import {
  formatRupiah,
  formatTanggalIndonesia,
  hariIniWib,
} from "@/lib/servis/validasi";

export default async function HalamanRekap() {
  await connection();
  const hariIni = hariIniWib();
  const { bengkel, jumlah, total, daftar } = await ambilRekapHariIni(hariIni);
  const tanggalTampil = formatTanggalIndonesia(hariIni);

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
        <h1 className="text-2xl font-bold">Rekap hari ini</h1>
        <p className="mt-1 text-sm text-neutral-600">{tanggalTampil}</p>
      </div>

      <section
        aria-label="Ringkasan hari ini"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <div className="rounded-2xl border border-neutral-200 p-4">
          <p className="text-sm text-neutral-600">Jumlah servis</p>
          <p className="mt-1 text-3xl font-bold text-neutral-900">
            {new Intl.NumberFormat("id-ID").format(jumlah)}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 p-4">
          <p className="text-sm text-neutral-600">Total biaya</p>
          <p className="mt-1 text-3xl font-bold text-neutral-900">
            {formatRupiah(total)}
          </p>
        </div>
      </section>

      <section aria-labelledby="judul-daftar-rekap" className="flex flex-col gap-3">
        <h2
          id="judul-daftar-rekap"
          className="text-base font-bold text-neutral-900"
        >
          Servis hari ini
        </h2>

        {jumlah > daftar.length && (
          <p className="text-xs text-neutral-500">
            Menampilkan {daftar.length} servis terbaru dari {jumlah} servis hari
            ini.
          </p>
        )}

        {daftar.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-600">
            Belum ada servis hari ini.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {daftar.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/motor/${item.kendaraan_id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-4 active:bg-neutral-50"
                >
                  <div className="min-w-0">
                    <p className="text-base font-bold text-neutral-900">
                      {item.plat}
                    </p>
                    <p className="truncate text-sm text-neutral-600">
                      {item.jenis_nama}
                    </p>
                  </div>
                  <span className="shrink-0 text-base font-semibold text-neutral-900">
                    {formatRupiah(item.biaya)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
