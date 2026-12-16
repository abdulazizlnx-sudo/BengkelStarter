import { describe, expect, it } from "vitest";
import {
  bersihkanKueriPlat,
  formatRupiah,
  formatTanggalIndonesia,
  hariIniWib,
  MAKS_BIAYA,
  MAKS_KM,
  tambahHari,
  validasiBiaya,
  validasiInputServis,
  validasiKm,
  validasiTanggalBerikutnya,
  validasiTanggalServis,
} from "./validasi";

describe("hariIniWib dan tambahHari", () => {
  it("menghitung tanggal WIB melewati tengah malam UTC", () => {
    expect(hariIniWib(new Date("2026-12-16T18:30:00Z"))).toBe("2026-12-17");
    expect(hariIniWib(new Date("2026-12-17T16:59:00Z"))).toBe("2026-12-17");
    expect(hariIniWib(new Date("2026-12-17T17:00:00Z"))).toBe("2026-12-18");
  });

  it("menambah hari lintas bulan dan lintas tahun kabisat", () => {
    expect(tambahHari("2024-02-28", 1)).toBe("2024-02-29");
    expect(tambahHari("2024-02-29", 1)).toBe("2024-03-01");
    expect(tambahHari("2025-02-28", 1)).toBe("2025-03-01");
    expect(tambahHari("2026-12-30", 5)).toBe("2027-01-04");
    expect(tambahHari("2026-01-15", 60)).toBe("2026-03-16");
  });
});

describe("formatTanggalIndonesia, formatRupiah, bersihkanKueriPlat", () => {
  it("memformat tanggal Indonesia dan rupiah", () => {
    expect(formatTanggalIndonesia("2026-12-17")).toBe("17 Des 2026");
    expect(formatRupiah(150000)).toBe("Rp150.000");
    expect(formatRupiah(0)).toBe("Rp0");
  });

  it("membuang karakter selain A-Z0-9 pada kueri plat", () => {
    expect(bersihkanKueriPlat("b 1234_%\\abc*")).toBe("B1234ABC");
    expect(bersihkanKueriPlat("  ___%%%  ")).toBe("");
  });
});

describe("validasiTanggalServis dan validasiTanggalBerikutnya", () => {
  it("menerima tanggal nyata hari ini/lalu dan menolak tanggal palsu atau besok", () => {
    const hariIni = "2026-12-17";
    expect(validasiTanggalServis("2026-12-17", hariIni)).toEqual({
      ok: true,
      tanggal: "2026-12-17",
    });
    expect(validasiTanggalServis("2026-12-01", hariIni)).toEqual({
      ok: true,
      tanggal: "2026-12-01",
    });
    expect(validasiTanggalServis("2026-02-31", hariIni).ok).toBe(false);
    expect(validasiTanggalServis("2026-12-18", hariIni).ok).toBe(false);
    expect(validasiTanggalServis("", hariIni).ok).toBe(false);
  });

  it("menolak tanggal berikutnya <= tanggal servis dan menerima +1 hari atau kosong", () => {
    expect(validasiTanggalBerikutnya("", "2026-12-17")).toEqual({
      ok: true,
      tanggal_berikutnya: null,
    });
    expect(validasiTanggalBerikutnya("2026-12-17", "2026-12-17").ok).toBe(
      false,
    );
    expect(validasiTanggalBerikutnya("2026-12-16", "2026-12-17").ok).toBe(
      false,
    );
    expect(validasiTanggalBerikutnya("2026-12-18", "2026-12-17")).toEqual({
      ok: true,
      tanggal_berikutnya: "2026-12-18",
    });
  });
});

describe("validasiKm dan validasiBiaya", () => {
  it("memvalidasi km batas 0 sampai 2.000.000 serta kosong = null", () => {
    expect(validasiKm("")).toEqual({ ok: true, km: null });
    expect(validasiKm("   ")).toEqual({ ok: true, km: null });
    expect(validasiKm("0")).toEqual({ ok: true, km: 0 });
    expect(validasiKm(String(MAKS_KM))).toEqual({ ok: true, km: 2_000_000 });

    for (const salah of ["2000001", "-1", "1.5", "abc"]) {
      expect(validasiKm(salah).ok).toBe(false);
    }
  });

  it("memvalidasi biaya kosong, titik, spasi, batas atas, dan menolak format tidak valid", () => {
    expect(validasiBiaya("")).toEqual({ ok: true, biaya: 0 });
    expect(validasiBiaya("150000")).toEqual({ ok: true, biaya: 150_000 });
    expect(validasiBiaya("150.000")).toEqual({ ok: true, biaya: 150_000 });
    expect(validasiBiaya("150 000")).toEqual({ ok: true, biaya: 150_000 });
    expect(validasiBiaya("100.000.000")).toEqual({
      ok: true,
      biaya: MAKS_BIAYA,
    });

    for (const salah of ["1e5", "-5", "1.5", "100.000.001", "abc"]) {
      expect(validasiBiaya(salah).ok).toBe(false);
    }
  });
});

describe("validasiInputServis", () => {
  it("menggabungkan validasi form servis lengkap", () => {
    const fd = new FormData();
    fd.set("tanggal", "2026-12-17");
    fd.set("tanggal_berikutnya", "");
    fd.set("km", "");
    fd.set("biaya", "150.000");

    expect(validasiInputServis(fd, "2026-12-17")).toEqual({
      ok: true,
      data: {
        tanggal: "2026-12-17",
        tanggal_berikutnya: null,
        km: null,
        biaya: 150_000,
      },
    });
  });
});
