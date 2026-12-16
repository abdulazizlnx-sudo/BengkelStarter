// Plat kendaraan Indonesia: huruf kapital dan angka 3-10 karakter tanpa spasi (sesuai schema.sql).
const POLA_PLAT = /^[A-Z0-9]{3,10}$/;

/**
 * Menormalkan plat kendaraan menjadi huruf besar tanpa spasi.
 * Mengembalikan null kalau format tidak sesuai constraint schema.sql (^[A-Z0-9]{3,10}$).
 */
export function normalisasiPlat(masukan: string): string | null {
  const bersih = masukan.trim().replace(/\s+/g, "").toUpperCase();
  return POLA_PLAT.test(bersih) ? bersih : null;
}
