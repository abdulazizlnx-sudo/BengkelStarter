import { describe, expect, it } from "vitest";
import {
  adaBarisTerdampak,
  MAKS_MODEL_KENDARAAN,
  MAKS_NAMA_PELANGGAN,
  pesanGalatKendaraan,
  uuidValid,
  validasiInputKendaraan,
  validasiInputPelanggan,
} from "./validasi";

describe("validasiInputPelanggan", () => {
  it("menormalkan nama, no_hp, dan default setuju_pengingat false", () => {
    const fd = new FormData();
    fd.set("nama", "  Budi Santoso  ");
    fd.set("no_hp", "0812-3456-7890");

    expect(validasiInputPelanggan(fd)).toEqual({
      ok: true,
      data: {
        nama: "Budi Santoso",
        no_hp: "6281234567890",
        setuju_pengingat: false,
      },
    });
  });

  it("menerima setuju_pengingat ketika dicentang", () => {
    const fd = new FormData();
    fd.set("nama", "Siti");
    fd.set("no_hp", "+62 813 1111 2222");
    fd.set("setuju_pengingat", "on");

    expect(validasiInputPelanggan(fd)).toEqual({
      ok: true,
      data: {
        nama: "Siti",
        no_hp: "6281311112222",
        setuju_pengingat: true,
      },
    });
  });

  it("menolak nama kosong atau nomor HP tidak valid", () => {
    const fdNamaKosong = new FormData();
    fdNamaKosong.set("nama", "   ");
    fdNamaKosong.set("no_hp", "081234567890");
    expect(validasiInputPelanggan(fdNamaKosong).ok).toBe(false);

    const fdHpSalah = new FormData();
    fdHpSalah.set("nama", "Budi");
    fdHpSalah.set("no_hp", "021123456");
    expect(validasiInputPelanggan(fdHpSalah).ok).toBe(false);
  });

  it("menerima nama tepat di batas maksimal dan menolak jika lebih satu karakter", () => {
    const fdPas = new FormData();
    fdPas.set("nama", "A".repeat(MAKS_NAMA_PELANGGAN));
    fdPas.set("no_hp", "081234567890");
    expect(validasiInputPelanggan(fdPas).ok).toBe(true);

    const fdLebih = new FormData();
    fdLebih.set("nama", "A".repeat(MAKS_NAMA_PELANGGAN + 1));
    fdLebih.set("no_hp", "081234567890");
    const hasil = validasiInputPelanggan(fdLebih);
    expect(hasil.ok).toBe(false);
    if (!hasil.ok) {
      expect(hasil.galat).toContain(`${MAKS_NAMA_PELANGGAN}`);
    }
  });
});

describe("validasiInputKendaraan", () => {
  it("menormalkan plat dan model opsional", () => {
    const fd = new FormData();
    fd.set("plat", "b 1234 abc");
    fd.set("model", "  Honda Beat  ");

    expect(validasiInputKendaraan(fd)).toEqual({
      ok: true,
      data: { plat: "B1234ABC", model: "Honda Beat" },
    });

    const fdTanpaModel = new FormData();
    fdTanpaModel.set("plat", "d 4455 xy");
    fdTanpaModel.set("model", "   ");

    expect(validasiInputKendaraan(fdTanpaModel)).toEqual({
      ok: true,
      data: { plat: "D4455XY", model: null },
    });
  });

  it("menolak plat yang tidak sesuai constraint", () => {
    const fd = new FormData();
    fd.set("plat", "B-1234-ABC");
    expect(validasiInputKendaraan(fd).ok).toBe(false);
  });

  it("menerima model tepat di batas maksimal dan menolak jika lebih satu karakter", () => {
    const fdPas = new FormData();
    fdPas.set("plat", "B 1234 ABC");
    fdPas.set("model", "M".repeat(MAKS_MODEL_KENDARAAN));
    expect(validasiInputKendaraan(fdPas).ok).toBe(true);

    const fdLebih = new FormData();
    fdLebih.set("plat", "B 1234 ABC");
    fdLebih.set("model", "M".repeat(MAKS_MODEL_KENDARAAN + 1));
    const hasil = validasiInputKendaraan(fdLebih);
    expect(hasil.ok).toBe(false);
    if (!hasil.ok) {
      expect(hasil.galat).toContain(`${MAKS_MODEL_KENDARAAN}`);
    }
  });
});

describe("pesanGalatKendaraan", () => {
  it("menampilkan pesan jelas untuk plat ganda (23505)", () => {
    expect(pesanGalatKendaraan({ code: "23505" }, "B1234ABC", "simpan")).toBe(
      "Plat B1234ABC sudah terdaftar di bengkel ini.",
    );
    expect(pesanGalatKendaraan({ code: "23505" }, "B1234ABC", "ubah")).toBe(
      "Plat B1234ABC sudah terdaftar di bengkel ini.",
    );
  });
});

describe("adaBarisTerdampak dan uuidValid", () => {
  it("mendeteksi 0 baris terdampak sebagai false", () => {
    expect(adaBarisTerdampak([])).toBe(false);
    expect(adaBarisTerdampak(null)).toBe(false);
    expect(adaBarisTerdampak(undefined)).toBe(false);
    expect(adaBarisTerdampak([{ id: "1" }])).toBe(true);
  });

  it("memvalidasi format UUID", () => {
    expect(uuidValid("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
    expect(uuidValid("bukan-uuid")).toBe(false);
  });
});
