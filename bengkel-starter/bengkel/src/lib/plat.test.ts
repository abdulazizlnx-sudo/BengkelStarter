import { describe, expect, it } from "vitest";
import { normalisasiPlat } from "./plat";

describe("normalisasiPlat", () => {
  it("mengubah huruf menjadi kapital dan menghapus spasi", () => {
    expect(normalisasiPlat("b 1234 abc")).toBe("B1234ABC");
    expect(normalisasiPlat("  ab   12  cd  ")).toBe("AB12CD");
    expect(normalisasiPlat("D\t1234\nXYZ")).toBe("D1234XYZ");
  });

  it("menerima panjang 3 sampai 10 karakter alfanumerik", () => {
    expect(normalisasiPlat("B1A")).toBe("B1A");
    expect(normalisasiPlat("AB1234CDEF")).toBe("AB1234CDEF");
  });

  it("menolak input kosong, terlalu pendek, terlalu panjang, atau bertanda baca", () => {
    expect(normalisasiPlat("")).toBeNull();
    expect(normalisasiPlat("   ")).toBeNull();
    expect(normalisasiPlat("B1")).toBeNull();
    expect(normalisasiPlat("AB12345CDEF")).toBeNull();
    expect(normalisasiPlat("B-1234-ABC")).toBeNull();
    expect(normalisasiPlat("B 1234!AB")).toBeNull();
  });
});
