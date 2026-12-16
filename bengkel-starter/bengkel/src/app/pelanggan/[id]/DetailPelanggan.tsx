"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { STATUS_AWAL, type StatusForm } from "@/lib/auth/status";
import {
  hapusKendaraan,
  hapusPelanggan,
  tambahKendaraan,
  ubahKendaraan,
  ubahPelanggan,
} from "@/lib/pelanggan/actions";
import type {
  KendaraanItem,
  PelangganDenganKendaraan,
} from "@/lib/pelanggan/data";
import {
  MAKS_MODEL_KENDARAAN,
  MAKS_NAMA_PELANGGAN,
} from "@/lib/pelanggan/validasi";

function FormUbahKendaraan({
  pelangganId,
  motor,
  onBatal,
  onBerhasil,
}: {
  pelangganId: string;
  motor: KendaraanItem;
  onBatal: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const [plat, setPlat] = useState(motor.plat);
  const [model, setModel] = useState(motor.model ?? "");
  const [status, aksi, sedangProses] = useActionState(
    async (prev: StatusForm, fd: FormData) => {
      const res = await ubahKendaraan(prev, fd);
      if (!res.galat && res.pesan) {
        onBerhasil(res.pesan);
      }
      return res;
    },
    STATUS_AWAL,
  );

  return (
    <form action={aksi} className="mt-3 flex flex-col gap-3 border-t border-neutral-200 pt-3">
      <input type="hidden" name="kendaraan_id" value={motor.id} />
      <input type="hidden" name="pelanggan_id" value={pelangganId} />

      <label className="flex flex-col gap-1 text-sm font-medium">
        Plat nomor
        <input
          name="plat"
          type="text"
          autoCapitalize="characters"
          value={plat}
          onChange={(e) => setPlat(e.target.value)}
          required
          className="h-12 rounded-xl border border-neutral-300 px-3 text-base font-normal uppercase"
        />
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
          className="h-12 rounded-xl border border-neutral-300 px-3 text-base font-normal"
        />
      </label>

      {status.galat && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {status.galat}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={sedangProses}
          className="h-12 flex-1 rounded-xl bg-neutral-900 text-sm font-semibold text-white disabled:opacity-60"
        >
          {sedangProses ? "Menyimpan..." : "Simpan motor"}
        </button>
        <button
          type="button"
          onClick={onBatal}
          className="h-12 rounded-xl border border-neutral-300 px-4 text-sm font-semibold text-neutral-700"
        >
          Batal
        </button>
      </div>
    </form>
  );
}

function KartuKendaraan({
  pelangganId,
  motor,
  onPesanMotor,
}: {
  pelangganId: string;
  motor: KendaraanItem;
  onPesanMotor: (pesan: string) => void;
}) {
  const [mode, setMode] = useState<"tampil" | "ubah" | "hapus">("tampil");
  const [statusHapus, aksiHapus, sedangHapus] = useActionState(
    async (prev: StatusForm, fd: FormData) => {
      const res = await hapusKendaraan(prev, fd);
      if (!res.galat && res.pesan) {
        setMode("tampil");
        onPesanMotor(res.pesan);
      }
      return res;
    },
    STATUS_AWAL,
  );

  return (
    <li className="rounded-2xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link
            href={`/motor/${motor.id}`}
            className="text-base font-bold text-neutral-900 underline"
          >
            {motor.plat}
          </Link>
          <p className="text-sm text-neutral-600">
            {motor.model ?? "Tanpa keterangan model"}
          </p>
        </div>

        {mode === "tampil" && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("ubah")}
              className="h-11 rounded-xl border border-neutral-300 px-3.5 text-sm font-semibold text-neutral-800"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={() => setMode("hapus")}
              className="h-11 rounded-xl border border-red-200 px-3.5 text-sm font-semibold text-red-700"
            >
              Hapus
            </button>
          </div>
        )}
      </div>

      {mode === "tampil" && (
        <Link
          href={`/servis/baru?kendaraan=${motor.id}`}
          className="mt-3 flex h-14 w-full items-center justify-center rounded-xl bg-neutral-900 text-base font-semibold text-white"
        >
          Input servis
        </Link>
      )}

      {mode === "ubah" && (
        <FormUbahKendaraan
          pelangganId={pelangganId}
          motor={motor}
          onBatal={() => setMode("tampil")}
          onBerhasil={(pesan) => {
            setMode("tampil");
            onPesanMotor(pesan);
          }}
        />
      )}

      {mode === "hapus" && (
        <form
          action={aksiHapus}
          className="mt-3 flex flex-col gap-3 rounded-xl bg-red-50 p-3"
        >
          <input type="hidden" name="kendaraan_id" value={motor.id} />
          <input type="hidden" name="pelanggan_id" value={pelangganId} />
          <p className="text-sm font-medium text-red-900">
            Hapus motor {motor.plat}? Semua riwayat servis motor ini ikut
            terhapus.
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
              {sedangHapus ? "Menghapus..." : "Ya, hapus motor"}
            </button>
            <button
              type="button"
              onClick={() => setMode("tampil")}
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

export default function DetailPelanggan({
  pelanggan,
}: {
  pelanggan: PelangganDenganKendaraan;
}) {
  const [nama, setNama] = useState(pelanggan.nama);
  const [noHp, setNoHp] = useState(pelanggan.no_hp);
  const [setuju, setSetuju] = useState(pelanggan.setuju_pengingat);
  const [statusUbah, aksiUbah, sedangUbah] = useActionState(
    ubahPelanggan,
    STATUS_AWAL,
  );

  const [platBaru, setPlatBaru] = useState("");
  const [modelBaru, setModelBaru] = useState("");
  const [pesanMotor, setPesanMotor] = useState<string | null>(null);
  const [statusTambahMotor, aksiTambahMotor, sedangTambahMotor] =
    useActionState(async (prev: StatusForm, fd: FormData) => {
      setPesanMotor(null);
      const res = await tambahKendaraan(prev, fd);
      if (!res.galat) {
        setPlatBaru("");
        setModelBaru("");
        setPesanMotor(res.pesan);
      }
      return res;
    }, STATUS_AWAL);

  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [statusHapusPelanggan, aksiHapusPelanggan, sedangHapusPelanggan] =
    useActionState(hapusPelanggan, STATUS_AWAL);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="judul-data-pelanggan">
        <h2
          id="judul-data-pelanggan"
          className="mb-3 text-base font-bold text-neutral-900"
        >
          Data pelanggan
        </h2>

        <form action={aksiUbah} className="flex flex-col gap-4">
          <input type="hidden" name="pelanggan_id" value={pelanggan.id} />

          <label className="flex flex-col gap-1 text-sm font-medium">
            Nama pelanggan
            <input
              name="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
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
              required
              className="h-14 rounded-xl border border-neutral-300 px-4 text-base font-normal"
            />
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

          {statusUbah.galat && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {statusUbah.galat}
            </p>
          )}
          {statusUbah.pesan && (
            <p
              role="status"
              className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {statusUbah.pesan}
            </p>
          )}

          <button
            type="submit"
            disabled={sedangUbah}
            className="h-14 rounded-xl bg-neutral-900 text-base font-semibold text-white disabled:opacity-60"
          >
            {sedangUbah ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </form>
      </section>

      <section
        aria-labelledby="judul-daftar-motor"
        className="border-t border-neutral-200 pt-6"
      >
        <h2
          id="judul-daftar-motor"
          className="mb-3 text-base font-bold text-neutral-900"
        >
          Daftar motor ({pelanggan.kendaraan.length})
        </h2>

        {pesanMotor && (
          <p
            role="status"
            className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {pesanMotor}
          </p>
        )}

        {pelanggan.kendaraan.length > 0 ? (
          <ul className="mb-5 flex flex-col gap-3">
            {pelanggan.kendaraan.map((motor) => (
              <KartuKendaraan
                key={motor.id}
                pelangganId={pelanggan.id}
                motor={motor}
                onPesanMotor={setPesanMotor}
              />
            ))}
          </ul>
        ) : (
          <p className="mb-5 rounded-xl bg-neutral-100 p-4 text-sm text-neutral-600">
            Pelanggan ini belum memiliki motor terdaftar.
          </p>
        )}

        <form
          action={aksiTambahMotor}
          className="flex flex-col gap-3 rounded-2xl border border-neutral-200 p-4"
        >
          <p className="text-sm font-semibold text-neutral-900">
            + Tambah motor
          </p>
          <input type="hidden" name="pelanggan_id" value={pelanggan.id} />

          <label className="flex flex-col gap-1 text-sm font-medium">
            Plat nomor
            <input
              name="plat"
              type="text"
              autoCapitalize="characters"
              value={platBaru}
              onChange={(e) => setPlatBaru(e.target.value)}
              placeholder="B 1234 ABC"
              required
              className="h-12 rounded-xl border border-neutral-300 px-3 text-base font-normal uppercase"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm font-medium">
            Merk / model (opsional)
            <input
              name="model"
              type="text"
              value={modelBaru}
              onChange={(e) => setModelBaru(e.target.value)}
              placeholder="Yamaha NMAX"
              maxLength={MAKS_MODEL_KENDARAAN}
              className="h-12 rounded-xl border border-neutral-300 px-3 text-base font-normal"
            />
          </label>

          {statusTambahMotor.galat && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {statusTambahMotor.galat}
            </p>
          )}

          <button
            type="submit"
            disabled={sedangTambahMotor}
            className="h-12 rounded-xl bg-neutral-900 text-sm font-semibold text-white disabled:opacity-60"
          >
            {sedangTambahMotor ? "Menambah..." : "Tambah motor"}
          </button>
        </form>
      </section>

      <section className="border-t border-neutral-200 pt-6">
        {!konfirmasiHapus ? (
          <button
            type="button"
            onClick={() => setKonfirmasiHapus(true)}
            className="h-12 w-full rounded-xl border border-red-300 text-base font-semibold text-red-700"
          >
            Hapus pelanggan
          </button>
        ) : (
          <form
            action={aksiHapusPelanggan}
            className="flex flex-col gap-3 rounded-2xl bg-red-50 p-4"
          >
            <input type="hidden" name="pelanggan_id" value={pelanggan.id} />
            <p className="text-sm font-medium text-red-900">
              Hapus pelanggan {pelanggan.nama}? Semua motor dan riwayat servisnya
              ikut terhapus.
            </p>

            {statusHapusPelanggan.galat && (
              <p role="alert" className="text-sm text-red-700">
                {statusHapusPelanggan.galat}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={sedangHapusPelanggan}
                className="h-12 flex-1 rounded-xl bg-red-700 text-sm font-semibold text-white disabled:opacity-60"
              >
                {sedangHapusPelanggan ? "Menghapus..." : "Ya, hapus pelanggan"}
              </button>
              <button
                type="button"
                onClick={() => setKonfirmasiHapus(false)}
                className="h-12 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
