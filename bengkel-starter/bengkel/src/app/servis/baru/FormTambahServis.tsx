"use client";

import { useActionState, useState } from "react";
import { STATUS_AWAL } from "@/lib/auth/status";
import type { JenisServisItem } from "@/lib/jenis-servis/data";
import { tambahServis } from "@/lib/servis/actions";
import type { KendaraanRingkas } from "@/lib/servis/data";
import {
  MAKS_KM,
  tambahHari,
  tanggalValid,
} from "@/lib/servis/validasi";

export default function FormTambahServis({
  kendaraan,
  daftarJenis,
  hariIni,
}: {
  kendaraan: KendaraanRingkas;
  daftarJenis: JenisServisItem[];
  hariIni: string;
}) {
  const jenisAwal = daftarJenis[0];
  const [jenisId, setJenisId] = useState(jenisAwal?.id ?? "");
  const [tanggal, setTanggal] = useState(hariIni);
  const [km, setKm] = useState("");
  const [biaya, setBiaya] = useState("");
  const [tanggalBerikutnya, setTanggalBerikutnya] = useState(() =>
    jenisAwal && tanggalValid(hariIni)
      ? tambahHari(hariIni, jenisAwal.interval_hari)
      : "",
  );
  const [ubahBerikutnyaManual, setUbahBerikutnyaManual] = useState(false);

  const [status, aksi, sedangProses] = useActionState(
    tambahServis,
    STATUS_AWAL,
  );

  const jenisTerpilih =
    daftarJenis.find((j) => j.id === jenisId) ?? jenisAwal;

  function saatGantiJenis(idBaru: string) {
    setJenisId(idBaru);
    if (!ubahBerikutnyaManual) {
      const jenisBaru = daftarJenis.find((j) => j.id === idBaru);
      if (jenisBaru && tanggalValid(tanggal)) {
        setTanggalBerikutnya(tambahHari(tanggal, jenisBaru.interval_hari));
      }
    }
  }

  function saatGantiTanggal(tanggalBaru: string) {
    setTanggal(tanggalBaru);
    if (!ubahBerikutnyaManual && jenisTerpilih && tanggalValid(tanggalBaru)) {
      setTanggalBerikutnya(
        tambahHari(tanggalBaru, jenisTerpilih.interval_hari),
      );
    }
  }

  return (
    <form action={aksi} className="flex flex-col gap-4">
      <input type="hidden" name="kendaraan_id" value={kendaraan.id} />

      <label className="flex flex-col gap-1 text-sm font-medium">
        Jenis servis
        <select
          name="jenis_id"
          value={jenisId}
          onChange={(e) => saatGantiJenis(e.target.value)}
          required
          className="h-14 rounded-xl border border-neutral-300 bg-white px-4 text-base font-normal"
        >
          {daftarJenis.map((j) => (
            <option key={j.id} value={j.id}>
              {j.nama} ({j.interval_hari} hari)
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Biaya (opsional)
        <input
          name="biaya"
          type="text"
          inputMode="numeric"
          value={biaya}
          onChange={(e) => setBiaya(e.target.value)}
          placeholder="0 (contoh: 150000)"
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        KM sekarang (opsional)
        <input
          name="km"
          type="number"
          inputMode="numeric"
          min={0}
          max={MAKS_KM}
          step={1}
          value={km}
          onChange={(e) => setKm(e.target.value)}
          placeholder="Contoh: 12500"
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Tanggal servis
        <input
          name="tanggal"
          type="date"
          max={hariIni}
          value={tanggal}
          onChange={(e) => saatGantiTanggal(e.target.value)}
          required
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Tanggal servis berikutnya
        <input
          name="tanggal_berikutnya"
          type="date"
          value={tanggalBerikutnya}
          onChange={(e) => {
            setUbahBerikutnyaManual(true);
            setTanggalBerikutnya(e.target.value);
          }}
          className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
        />
        {jenisTerpilih && (
          <span className="text-xs font-normal text-neutral-500">
            Otomatis +{jenisTerpilih.interval_hari} hari dari tanggal servis.
            Bisa diubah atau dikosongkan.
          </span>
        )}
      </label>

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
        {sedangProses ? "Menyimpan..." : "Simpan servis"}
      </button>
    </form>
  );
}
