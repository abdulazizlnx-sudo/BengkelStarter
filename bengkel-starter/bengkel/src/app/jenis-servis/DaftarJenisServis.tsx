"use client";

import { useActionState, useState } from "react";
import { STATUS_AWAL, type StatusForm } from "@/lib/auth/status";
import { tambahJenis, ubahIntervalJenis } from "@/lib/jenis-servis/actions";
import type { JenisServisItem } from "@/lib/jenis-servis/data";
import {
  MAKS_INTERVAL_HARI,
  MAKS_NAMA_JENIS,
  MIN_INTERVAL_HARI,
} from "@/lib/jenis-servis/validasi";

function BarisJenisServis({ jenis }: { jenis: JenisServisItem }) {
  const [interval, setInterval] = useState(String(jenis.interval_hari));
  const [status, aksi, sedangProses] = useActionState(
    ubahIntervalJenis,
    STATUS_AWAL,
  );

  return (
    <li className="rounded-2xl border border-neutral-200 p-4">
      <form action={aksi} className="flex flex-col gap-3">
        <input type="hidden" name="jenis_id" value={jenis.id} />

        <p className="text-base font-bold text-neutral-900">{jenis.nama}</p>

        <div className="flex items-end gap-2">
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
            Interval (hari)
            <input
              name="interval_hari"
              type="number"
              inputMode="numeric"
              min={MIN_INTERVAL_HARI}
              max={MAKS_INTERVAL_HARI}
              step={1}
              value={interval}
              onChange={(e) => setInterval(e.target.value)}
              required
              className="h-14 w-full rounded-xl border border-neutral-300 px-4 text-base font-normal"
            />
          </label>

          <button
            type="submit"
            disabled={sedangProses}
            className="h-14 shrink-0 rounded-xl bg-neutral-900 px-5 text-base font-semibold text-white disabled:opacity-60"
          >
            {sedangProses ? "Menyimpan..." : "Simpan"}
          </button>
        </div>

        {status.galat && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {status.galat}
          </p>
        )}
        {status.pesan && (
          <p
            role="status"
            className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {status.pesan}
          </p>
        )}
      </form>
    </li>
  );
}

export default function DaftarJenisServis({
  daftar,
}: {
  daftar: JenisServisItem[];
}) {
  const [namaBaru, setNamaBaru] = useState("");
  const [intervalBaru, setIntervalBaru] = useState("");
  const [statusTambah, aksiTambah, sedangTambah] = useActionState(
    async (prev: StatusForm, fd: FormData) => {
      const res = await tambahJenis(prev, fd);
      if (!res.galat) {
        setNamaBaru("");
        setIntervalBaru("");
      }
      return res;
    },
    STATUS_AWAL,
  );

  return (
    <div className="flex flex-col gap-6">
      {daftar.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-600">
          Belum ada jenis servis terdaftar.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {daftar.map((jenis) => (
            <BarisJenisServis key={jenis.id} jenis={jenis} />
          ))}
        </ul>
      )}

      <section
        aria-labelledby="judul-tambah-jenis"
        className="border-t border-neutral-200 pt-6"
      >
        <h2
          id="judul-tambah-jenis"
          className="mb-3 text-base font-bold text-neutral-900"
        >
          + Tambah jenis servis
        </h2>

        <form
          action={aksiTambah}
          className="flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4"
        >
          <label className="flex flex-col gap-1 text-sm font-medium">
            Nama jenis servis
            <input
              name="nama"
              type="text"
              value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              placeholder="Ganti kampas rem"
              maxLength={MAKS_NAMA_JENIS}
              required
              className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Interval (hari)
            <input
              name="interval_hari"
              type="number"
              inputMode="numeric"
              min={MIN_INTERVAL_HARI}
              max={MAKS_INTERVAL_HARI}
              step={1}
              value={intervalBaru}
              onChange={(e) => setIntervalBaru(e.target.value)}
              placeholder="90"
              required
              className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
            />
            <span className="text-xs font-normal text-neutral-500">
              Bilangan bulat 1 sampai 730 hari.
            </span>
          </label>

          {statusTambah.galat && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {statusTambah.galat}
            </p>
          )}
          {statusTambah.pesan && (
            <p
              role="status"
              className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {statusTambah.pesan}
            </p>
          )}

          <button
            type="submit"
            disabled={sedangTambah}
            className="h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
          >
            {sedangTambah ? "Menambah..." : "Tambah jenis servis"}
          </button>
        </form>
      </section>
    </div>
  );
}
