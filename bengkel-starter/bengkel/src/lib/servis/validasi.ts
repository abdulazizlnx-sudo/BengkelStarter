export const MAKS_KM = 2_000_000;
export const MAKS_BIAYA = 100_000_000;

const POLA_TANGGAL = /^(\d{4})-(\d{2})-(\d{2})$/;

export type InputServis = {
  tanggal: string;
  tanggal_berikutnya: string | null;
  km: number | null;
  biaya: number;
};

/**
 * Mengembalikan tanggal hari ini di zona Asia/Jakarta dalam format YYYY-MM-DD.
 */
export function hariIniWib(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const tahun = parts.find((p) => p.type === "year")?.value ?? "";
  const bulan = parts.find((p) => p.type === "month")?.value ?? "";
  const hari = parts.find((p) => p.type === "day")?.value ?? "";
  return `${tahun}-${bulan}-${hari}`;
}

export function parseTanggal(nilai: string): {
  tahun: number;
  bulan: number;
  hari: number;
} | null {
  const cocok = POLA_TANGGAL.exec(nilai.trim());
  if (!cocok) return null;

  const tahun = Number(cocok[1]);
  const bulan = Number(cocok[2]);
  const hari = Number(cocok[3]);

  const dt = new Date(Date.UTC(tahun, bulan - 1, hari));
  if (
    dt.getUTCFullYear() !== tahun ||
    dt.getUTCMonth() !== bulan - 1 ||
    dt.getUTCDate() !== hari
  ) {
    return null;
  }

  return { tahun, bulan, hari };
}

export function tanggalValid(nilai: string): boolean {
  return parseTanggal(nilai) !== null;
}

/**
 * Menambah n hari ke tanggal YYYY-MM-DD berbasis Date.UTC.
 */
export function tambahHari(tanggal: string, n: number): string {
  const parsed = parseTanggal(tanggal);
  if (!parsed) {
    throw new Error(`Tanggal tidak valid: ${tanggal}`);
  }
  const dt = new Date(
    Date.UTC(parsed.tahun, parsed.bulan - 1, parsed.hari + n),
  );
  return dt.toISOString().slice(0, 10);
}

/**
 * Memformat string tanggal YYYY-MM-DD ke format Indonesia (mis. "17 Des 2026")
 * memakai timeZone UTC agar tanggal tidak bergeser.
 */
export function formatTanggalIndonesia(tanggal: string): string {
  const parsed = parseTanggal(tanggal);
  if (!parsed) return tanggal;
  const dt = new Date(Date.UTC(parsed.tahun, parsed.bulan - 1, parsed.hari));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function formatRupiah(biaya: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(biaya)}`;
}

/**
 * Membersihkan input pencarian plat sehingga hanya menyisakan A-Z0-9.
 * Mencegah karakter wildcard seperti "%" dan "_" masuk ke ilike.
 */
export function bersihkanKueriPlat(masukan: string): string {
  return masukan
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function validasiTanggalServis(
  nilai: string,
  batasHariIni: string = hariIniWib(),
): { ok: true; tanggal: string } | { ok: false; galat: string } {
  const bersih = nilai.trim();
  if (!bersih || !tanggalValid(bersih)) {
    return { ok: false, galat: "Tanggal servis tidak valid." };
  }
  if (bersih > batasHariIni) {
    return {
      ok: false,
      galat: "Tanggal servis tidak boleh lebih dari hari ini.",
    };
  }
  return { ok: true, tanggal: bersih };
}

export function validasiTanggalBerikutnya(
  nilai: string,
  tanggalServis: string,
): { ok: true; tanggal_berikutnya: string | null } | { ok: false; galat: string } {
  const bersih = nilai.trim();
  if (!bersih) {
    return { ok: true, tanggal_berikutnya: null };
  }
  if (!tanggalValid(bersih)) {
    return { ok: false, galat: "Tanggal servis berikutnya tidak valid." };
  }
  if (bersih <= tanggalServis) {
    return {
      ok: false,
      galat: "Tanggal berikutnya harus setelah tanggal servis.",
    };
  }
  return { ok: true, tanggal_berikutnya: bersih };
}

export function validasiKm(
  nilai: string,
): { ok: true; km: number | null } | { ok: false; galat: string } {
  const bersih = nilai.trim();
  if (!bersih) {
    return { ok: true, km: null };
  }
  if (!/^[0-9]+$/.test(bersih)) {
    return { ok: false, galat: "KM harus bilangan bulat 0 sampai 2.000.000." };
  }
  const angka = Number(bersih);
  if (!Number.isSafeInteger(angka) || angka < 0 || angka > MAKS_KM) {
    return { ok: false, galat: "KM maksimal 2.000.000." };
  }
  return { ok: true, km: angka };
}

export function validasiBiaya(
  nilai: string,
): { ok: true; biaya: number } | { ok: false; galat: string } {
  const bersih = nilai.trim();
  if (!bersih) {
    return { ok: true, biaya: 0 };
  }

  let digit: string | null = null;
  if (/^[0-9]+$/.test(bersih)) {
    digit = bersih;
  } else if (/^[0-9]{1,3}(\.[0-9]{3})+$/.test(bersih)) {
    digit = bersih.replace(/\./g, "");
  } else if (/^[0-9]{1,3}( [0-9]{3})+$/.test(bersih)) {
    digit = bersih.replace(/ /g, "");
  }

  if (digit === null) {
    return {
      ok: false,
      galat: "Biaya harus angka bulat (contoh: 150000 atau 150.000).",
    };
  }

  const angka = Number(digit);
  if (!Number.isSafeInteger(angka) || angka < 0 || angka > MAKS_BIAYA) {
    return { ok: false, galat: "Biaya maksimal Rp100.000.000." };
  }

  return { ok: true, biaya: angka };
}

export function validasiInputServis(
  formData: FormData,
  batasHariIni: string = hariIniWib(),
): { ok: true; data: InputServis } | { ok: false; galat: string } {
  const hasilTanggal = validasiTanggalServis(
    String(formData.get("tanggal") ?? ""),
    batasHariIni,
  );
  if (!hasilTanggal.ok) {
    return hasilTanggal;
  }

  const hasilBerikutnya = validasiTanggalBerikutnya(
    String(formData.get("tanggal_berikutnya") ?? ""),
    hasilTanggal.tanggal,
  );
  if (!hasilBerikutnya.ok) {
    return hasilBerikutnya;
  }

  const hasilKm = validasiKm(String(formData.get("km") ?? ""));
  if (!hasilKm.ok) {
    return hasilKm;
  }

  const hasilBiaya = validasiBiaya(String(formData.get("biaya") ?? ""));
  if (!hasilBiaya.ok) {
    return hasilBiaya;
  }

  return {
    ok: true,
    data: {
      tanggal: hasilTanggal.tanggal,
      tanggal_berikutnya: hasilBerikutnya.tanggal_berikutnya,
      km: hasilKm.km,
      biaya: hasilBiaya.biaya,
    },
  };
}
