// Nomor HP/WA Indonesia: 62 8xx, total 10-15 digit (62 + 8-13 digit, sesuai schema.sql).
const POLA_NO_WA = /^628[0-9]{7,12}$/;

/**
 * Menormalkan nomor WA/HP Indonesia ke format 62xxxxxxxxxx.
 * Menerima input seperti "0812-3456-7890", "+62 812 3456 7890", atau "6281234567890".
 * Mengembalikan null kalau format tidak valid.
 */
export function normalisasiNoWa(masukan: string): string | null {
  let angka = masukan.trim().replace(/[\s\-().]/g, "");
  if (angka.startsWith("+")) angka = angka.slice(1);
  if (!/^[0-9]+$/.test(angka)) return null;

  if (angka.startsWith("0")) {
    angka = `62${angka.slice(1)}`;
  } else if (angka.startsWith("8")) {
    angka = `62${angka}`;
  }

  return POLA_NO_WA.test(angka) ? angka : null;
}
