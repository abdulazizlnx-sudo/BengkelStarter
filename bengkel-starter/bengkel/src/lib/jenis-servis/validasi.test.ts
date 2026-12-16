import { describe, expect, it } from "vitest";
import {
  MAKS_INTERVAL_HARI,
  MAKS_NAMA_JENIS,
  MIN_INTERVAL_HARI,
  namaJenisSudahAda,
  pesanGalatJenisServis,
  validasiIntervalHari,
  validasiNamaJenis,
  validasiTambahJenis,
} from "./validasi";

describe("validasiNamaJenis", () => {
  it("menolak nama kosong atau spasi saja", () => {
    expect(validasiNamaJenis("").ok).toBe(false);
    expect(validasiNamaJenis("   \t\n  ").ok).toBe(false);
  });

  it("menerima nama tepat 50 karakter dan menolak 51 karakter", () => {
    const pas = "A".repeat(MAKS_NAMA_JENIS);
    const hasilPas = validasiNamaJenis(`  ${pas}  `);
    expect(hasilPas).toEqual({ ok: true, nama: pas });

    const lebih = "A".repeat(MAKS_NAMA_JENIS + 1);
    const hasilLebih = validasiNamaJenis(lebih);
    expect(hasilLebih.ok).toBe(false);
    if (!hasilLebih.ok) {
      expect(hasilLebih.galat).toContain(`${MAKS_NAMA_JENIS}`);
    }
  });
});

describe("validasiIntervalHari", () => {
  it("menerima batas bawah (1) dan batas atas (730)", () => {
    expect(validasiIntervalHari(String(MIN_INTERVAL_HARI))).toEqual({
      ok: true,
      interval_hari: 1,
    });
    expect(validasiIntervalHari(String(MAKS_INTERVAL_HARI))).toEqual({
      ok: true,
      interval_hari: 730,
    });
    expect(validasiIntervalHari(" 60 ")).toEqual({
      ok: true,
      interval_hari: 60,
    });
  });

  it("menolak 0, negatif, di atas 730, desimal, teks, kosong, dan spasi saja", () => {
    for (const tidakValid of [
      "0",
      "-1",
      "731",
      "1.5",
      "abc",
      "",
      "   ",
    ]) {
      expect(validasiIntervalHari(tidakValid).ok).toBe(false);
    }
  });
});

describe("validasiTambahJenis", () => {
  it("memvalidasi dan menormalkan input form tambah jenis servis", () => {
    const fd = new FormData();
    fd.set("nama", "  Ganti kampas rem  ");
    fd.set("interval_hari", "120");

    expect(validasiTambahJenis(fd)).toEqual({
      ok: true,
      data: {
        nama: "Ganti kampas rem",
        interval_hari: 120,
      },
    });
  });

  it("menolak jika nama atau interval tidak valid", () => {
    const fdKosong = new FormData();
    fdKosong.set("nama", "   ");
    fdKosong.set("interval_hari", "60");
    expect(validasiTambahJenis(fdKosong).ok).toBe(false);

    const fdDesimal = new FormData();
    fdDesimal.set("nama", "Tune up");
    fdDesimal.set("interval_hari", "1.5");
    expect(validasiTambahJenis(fdDesimal).ok).toBe(false);
  });
});

describe("namaJenisSudahAda dan pesanGalatJenisServis", () => {
  it("membandingkan nama jenis servis tanpa membedakan huruf besar/kecil", () => {
    expect(namaJenisSudahAda(["Ganti oli", "Servis rutin"], "ganti oli")).toBe(
      true,
    );
    expect(
      namaJenisSudahAda(["Ganti oli", "Servis rutin"], "  GANTI OLI "),
    ).toBe(true);
    expect(namaJenisSudahAda(["Ganti oli", "Servis rutin"], "Tune up")).toBe(
      false,
    );
  });

  it("menampilkan pesan jelas untuk error 23505", () => {
    expect(pesanGalatJenisServis({ code: "23505" }, "Tune up")).toBe(
      "Jenis servis Tune up sudah ada.",
    );
  });
});
