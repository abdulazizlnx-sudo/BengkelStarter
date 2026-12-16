"use client";

import { useActionState } from "react";
import { STATUS_AWAL } from "@/lib/auth/status";
import { tandaiTerkirim } from "@/lib/pengingat/actions";
import type { PengingatItem } from "@/lib/pengingat/data";
import {
  buatLinkWa,
  buatPesan,
  labelJatuhTempo,
} from "@/lib/pengingat/pesan";
import { formatTanggalIndonesia } from "@/lib/servis/validasi";

function KartuPengingat({
  item,
  namaBengkel,
  hariIni,
}: {
  item: PengingatItem;
  namaBengkel: string;
  hariIni: string;
}) {
  const [status, aksi, sedangProses] = useActionState(
    tandaiTerkirim,
    STATUS_AWAL,
  );

  const pesan = buatPesan({
    nama: item.nama,
    plat: item.plat,
    jenis: item.jenis,
    bengkel: namaBengkel,
  });
  const linkWa = buatLinkWa(item.no_hp, pesan);
  const labelTempo = labelJatuhTempo(item.tanggal_berikutnya, hariIni);
  const tanggalTampil = formatTanggalIndonesia(item.tanggal_berikutnya);
  const terlambat = item.tanggal_berikutnya < hariIni;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-neutral-200 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-base font-bold text-neutral-900">{item.nama}</p>
          <p className="text-sm font-medium text-neutral-700">
            {item.plat} · {item.jenis}
          </p>
        </div>

        <span
          className={
            terlambat
              ? "shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700"
              : "shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
          }
        >
          {labelTempo}
        </span>
      </div>

      <p className="text-xs text-neutral-500">
        Jadwal servis: {tanggalTampil}
      </p>

      {linkWa === null ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Nomor HP tidak valid
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <a
            href={linkWa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-14 w-full items-center justify-center rounded-xl bg-emerald-700 text-base font-semibold text-white"
          >
            Kirim WA
          </a>

          <form action={aksi}>
            <input type="hidden" name="servis_id" value={item.servis_id} />
            <button
              type="submit"
              disabled={sedangProses}
              className="h-14 w-full rounded-xl border border-neutral-300 text-base font-semibold text-neutral-900 disabled:opacity-60"
            >
              {sedangProses ? "Menyimpan..." : "Sudah dikirim"}
            </button>
          </form>
        </div>
      )}

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}
    </li>
  );
}

export default function DaftarPengingat({
  daftar,
  namaBengkel,
  hariIni,
}: {
  daftar: PengingatItem[];
  namaBengkel: string;
  hariIni: string;
}) {
  if (daftar.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-600">
        Tidak ada yang perlu diingatkan sekarang.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {daftar.map((item) => (
        <KartuPengingat
          key={item.servis_id}
          item={item}
          namaBengkel={namaBengkel}
          hariIni={hariIni}
        />
      ))}
    </ul>
  );
}
