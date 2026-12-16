"use client";

import { useActionState, useState } from "react";
import { STATUS_AWAL } from "@/lib/auth/status";
import { tambahPelanggan } from "@/lib/pelanggan/actions";
import {
  MAKS_MODEL_KENDARAAN,
  MAKS_NAMA_PELANGGAN,
} from "@/lib/pelanggan/validasi";

export default function FormTambahPelanggan() {
  const [status, aksi, sedangProses] = useActionState(
    tambahPelanggan,
    STATUS_AWAL,
  );
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [plat, setPlat] = useState("");
  const [model, setModel] = useState("");

  return (
    <form action={aksi} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Nama pelanggan
        <input
          name="nama"
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Budi Santoso"
          maxLength={MAKS_NAMA_PELANGGAN}
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Nomor HP
        <input
          name="no_hp"
          type="tel"
          inputMode="tel"
          value={noHp}
          onChange={(e) => setNoHp(e.target.value)}
          placeholder="0812-3456-7890"
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
        <span className="text-xs font-normal text-neutral-500">
          Boleh ketik awalan 08, +62, atau 62.
        </span>
      </label>

      <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-neutral-300 px-4 py-3 text-sm font-medium">
        <input
          name="setuju_pengingat"
          type="checkbox"
          checked={setuju}
          onChange={(e) => setSetuju(e.target.checked)}
          className="h-5 w-5 shrink-0 accent-neutral-900"
        />
        <span>Setuju diingatkan jadwal servis lewat WhatsApp</span>
      </label>

      <div className="mt-2 border-t border-neutral-200 pt-4">
        <p className="mb-3 text-sm font-semibold text-neutral-800">
          Motor pertama
        </p>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Plat nomor
            <input
              name="plat"
              type="text"
              autoCapitalize="characters"
              value={plat}
              onChange={(e) => setPlat(e.target.value)}
              placeholder="B 1234 ABC"
              required
              className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal uppercase"
            />
            <span className="text-xs font-normal text-neutral-500">
              Huruf/angka 3–10 karakter, disimpan huruf besar tanpa spasi.
            </span>
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Merk / model (opsional)
            <input
              name="model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Honda Beat"
              maxLength={MAKS_MODEL_KENDARAAN}
              className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
            />
          </label>
        </div>
      </div>

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}

      <button
        type="submit"
        disabled={sedangProses}
        className="mt-2 h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
      >
        {sedangProses ? "Menyimpan..." : "Simpan pelanggan"}
      </button>
    </form>
  );
}
