export const MAKS_NAMA_JENIS = 50;
export const MIN_INTERVAL_HARI = 1;
export const MAKS_INTERVAL_HARI = 730;

export type InputTambahJenis = {
  nama: string;
  interval_hari: number;
};

export function validasiNamaJenis(nilai: string):
  | { ok: true; nama: string }
  | { ok: false; galat: string } {
  const nama = nilai.trim();
  if (!nama) {
    return { ok: false, galat: "Nama jenis servis wajib diisi." };
  }
  if (nama.length > MAKS_NAMA_JENIS) {
    return {
      ok: false,
      galat: `Nama jenis servis maksimal ${MAKS_NAMA_JENIS} karakter.`,
    };
  }
  return { ok: true, nama };
}

export function validasiIntervalHari(nilai: string):
  | { ok: true; interval_hari: number }
  | { ok: false; galat: string } {
  const bersih = nilai.trim();
  if (!bersih) {
    return { ok: false, galat: "Interval hari wajib diisi." };
  }
  if (!/^[0-9]+$/.test(bersih)) {
    return {
      ok: false,
      galat: `Interval harus bilangan bulat antara ${MIN_INTERVAL_HARI} sampai ${MAKS_INTERVAL_HARI} hari.`,
    };
  }
  const angka = Number(bersih);
  if (
    !Number.isSafeInteger(angka) ||
    angka < MIN_INTERVAL_HARI ||
    angka > MAKS_INTERVAL_HARI
  ) {
    return {
      ok: false,
      galat: `Interval harus antara ${MIN_INTERVAL_HARI} sampai ${MAKS_INTERVAL_HARI} hari.`,
    };
  }
  return { ok: true, interval_hari: angka };
}

export function validasiTambahJenis(formData: FormData):
  | { ok: true; data: InputTambahJenis }
  | { ok: false; galat: string } {
  const hasilNama = validasiNamaJenis(String(formData.get("nama") ?? ""));
  if (!hasilNama.ok) {
    return hasilNama;
  }

  const hasilInterval = validasiIntervalHari(
    String(formData.get("interval_hari") ?? ""),
  );
  if (!hasilInterval.ok) {
    return hasilInterval;
  }

  return {
    ok: true,
    data: {
      nama: hasilNama.nama,
      interval_hari: hasilInterval.interval_hari,
    },
  };
}

export function namaJenisSudahAda(
  daftarNama: ReadonlyArray<string>,
  namaBaru: string,
): boolean {
  const target = namaBaru.trim().toLowerCase();
  return daftarNama.some((nama) => nama.trim().toLowerCase() === target);
}

export function pesanGalatJenisServis(
  error: { code?: string } | null | undefined,
  nama: string,
): string {
  if (error?.code === "23505") {
    return `Jenis servis ${nama} sudah ada.`;
  }
  return "Gagal menambah jenis servis. Coba lagi.";
}
