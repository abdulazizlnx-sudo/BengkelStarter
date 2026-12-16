import { describe, expect, it } from "vitest";
import { ringkasRekap } from "./hitung";

describe("ringkasRekap", () => {
  it("mengembalikan jumlah 0 dan total 0 untuk baris kosong", () => {
    expect(ringkasRekap([])).toEqual({ jumlah: 0, total: 0 });
  });

  it("menghitung satu baris termasuk biaya 0 sebagai satu servis", () => {
    expect(ringkasRekap([{ biaya: 150_000 }])).toEqual({
      jumlah: 1,
      total: 150_000,
    });
    expect(ringkasRekap([{ biaya: 0 }])).toEqual({
      jumlah: 1,
      total: 0,
    });
  });

  it("menjumlahkan banyak baris termasuk campuran biaya 0", () => {
    const baris = [
      { biaya: 0 },
      { biaya: 55_000 },
      { biaya: 125_000 },
      { biaya: 0 },
      { biaya: 20_000 },
    ];
    expect(ringkasRekap(baris)).toEqual({
      jumlah: 5,
      total: 200_000,
    });
  });

  it("menjaga presisi untuk total besar (500 x 100.000.000 = 50.000.000.000)", () => {
    const baris = Array.from({ length: 500 }, () => ({ biaya: 100_000_000 }));
    const hasil = ringkasRekap(baris);
    expect(hasil).toEqual({
      jumlah: 500,
      total: 50_000_000_000,
    });
    expect(Number.isSafeInteger(hasil.total)).toBe(true);
  });
});
