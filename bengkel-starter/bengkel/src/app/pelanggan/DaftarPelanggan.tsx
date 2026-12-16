"use client";

import Link from "next/link";
import { useState } from "react";
import type { PelangganDenganKendaraan } from "@/lib/pelanggan/data";

export default function DaftarPelanggan({
  daftar,
}: {
  daftar: PelangganDenganKendaraan[];
}) {
  const [cari, setCari] = useState("");
  const kueri = cari.trim().toLowerCase();
  const kueriTanpaSpasi = kueri.replace(/\s+/g, "");

  const hasil = kueri
    ? daftar.filter((p) => {
        if (p.nama.toLowerCase().includes(cari.trim().toLowerCase())) return true;
        if (p.no_hp.includes(kueriTanpaSpasi)) return true;
        return p.kendaraan.some(
          (k) =>
            k.plat.toLowerCase().includes(kueriTanpaSpasi) ||
            (k.model ?? "").toLowerCase().includes(kueri),
        );
      })
    : daftar;

  return (
    <div className="flex flex-col gap-4">
      {daftar.length > 0 && (
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama, no HP, atau plat..."
          aria-label="Cari pelanggan atau plat motor"
          className="h-12 w-full rounded-xl border border-neutral-300 px-4 text-base"
        />
      )}

      {daftar.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center">
          <p className="text-base font-medium text-neutral-800">
            Belum ada pelanggan
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            Tambahkan pelanggan pertama beserta plat motornya.
          </p>
          <Link
            href="/pelanggan/tambah"
            className="mt-4 inline-flex h-12 items-center justify-center rounded-xl bg-neutral-900 px-5 text-base font-semibold text-white"
          >
            + Tambah pelanggan
          </Link>
        </div>
      ) : hasil.length === 0 ? (
        <p className="rounded-xl bg-neutral-100 p-4 text-center text-sm text-neutral-600">
          Tidak ada pelanggan yang cocok dengan &ldquo;{cari.trim()}&rdquo;.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {hasil.map((p) => (
            <li key={p.id}>
              <Link
                href={`/pelanggan/${p.id}`}
                className="block rounded-2xl border border-neutral-200 p-4 active:bg-neutral-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-neutral-900">
                      {p.nama}
                    </p>
                    <p className="text-sm text-neutral-600">{p.no_hp}</p>
                  </div>
                  <span
                    className={
                      p.setuju_pengingat
                        ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                        : "rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600"
                    }
                  >
                    {p.setuju_pengingat ? "Setuju diingatkan" : "Tidak diingatkan"}
                  </span>
                </div>

                {p.kendaraan.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.kendaraan.map((k) => (
                      <span
                        key={k.id}
                        className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-800"
                      >
                        {k.plat}
                        {k.model ? ` · ${k.model}` : ""}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-neutral-500">
                    Belum ada motor terdaftar
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
