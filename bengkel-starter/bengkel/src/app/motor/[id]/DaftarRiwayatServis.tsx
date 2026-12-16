"use client";

import { useActionState, useState } from "react";
import { STATUS_AWAL, type StatusForm } from "@/lib/auth/status";
import { hapusServis } from "@/lib/servis/actions";
import type { RiwayatServisItem } from "@/lib/servis/data";
import {
  formatRupiah,
  formatTanggalIndonesia,
} from "@/lib/servis/validasi";

function BarisRiwayatServis({
  kendaraanId,
  item,
  onTerhapus,
}: {
  kendaraanId: string;
  item: RiwayatServisItem;
  onTerhapus: (pesan: string) => void;
}) {
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [statusHapus, aksiHapus, sedangHapus] = useActionState(
    async (prev: StatusForm, fd: FormData) => {
      const res = await hapusServis(prev, fd);
      if (!res.galat && res.pesan) {
        setKonfirmasiHapus(false);
        onTerhapus(res.pesan);
      }
      return res;
    },
    STATUS_AWAL,
  );

  const tanggalTampil = formatTanggalIndonesia(item.tanggal);
  const berikutnyaTampil = formatTanggalIndonesia(item.tanggal_berikutnya);

  return (
    <li className="rounded-2xl border border-neutral-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-base font-bold text-neutral-900">
            {item.jenis_nama}
          </p>
          <p className="text-sm text-neutral-600">
            {tanggalTampil}
            {item.km !== null
              ? ` · ${new Intl.NumberFormat("id-ID").format(item.km)} km`
              : ""}
          </p>
          <p className="text-sm font-semibold text-neutral-900">
            {formatRupiah(item.biaya)}
          </p>
          <p className="text-xs text-neutral-500">
            Servis berikutnya: {berikutnyaTampil}
          </p>
        </div>

        {!konfirmasiHapus && (
          <button
            type="button"
            onClick={() => setKonfirmasiHapus(true)}
            className="h-11 shrink-0 rounded-xl border border-red-200 px-3.5 text-sm font-semibold text-red-700"
          >
            Hapus
          </button>
        )}
      </div>

      {konfirmasiHapus && (
        <form
          action={aksiHapus}
          className="mt-3 flex flex-col gap-3 rounded-xl bg-red-50 p-3"
        >
          <input type="hidden" name="servis_id" value={item.id} />
          <input type="hidden" name="kendaraan_id" value={kendaraanId} />
          <p className="text-sm font-medium text-red-900">
            Hapus catatan {item.jenis_nama} tanggal {tanggalTampil}?
          </p>

          {statusHapus.galat && (
            <p role="alert" className="text-sm text-red-700">
              {statusHapus.galat}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={sedangHapus}
              className="h-11 flex-1 rounded-xl bg-red-700 text-sm font-semibold text-white disabled:opacity-60"
            >
              {sedangHapus ? "Menghapus..." : "Ya, hapus"}
            </button>
            <button
              type="button"
              onClick={() => setKonfirmasiHapus(false)}
              className="h-11 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700"
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </li>
  );
}

export default function DaftarRiwayatServis({
  kendaraanId,
  riwayat,
}: {
  kendaraanId: string;
  riwayat: RiwayatServisItem[];
}) {
  const [pesan, setPesan] = useState<string | null>(null);

  return (
    <section aria-labelledby="judul-riwayat" className="flex flex-col gap-3">
      <h2 id="judul-riwayat" className="text-base font-bold text-neutral-900">
        Riwayat servis ({riwayat.length})
      </h2>

      {pesan && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {pesan}
        </p>
      )}

      {riwayat.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-600">
          Belum ada catatan servis untuk motor ini.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {riwayat.map((item) => (
            <BarisRiwayatServis
              key={item.id}
              kendaraanId={kendaraanId}
              item={item}
              onTerhapus={setPesan}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
