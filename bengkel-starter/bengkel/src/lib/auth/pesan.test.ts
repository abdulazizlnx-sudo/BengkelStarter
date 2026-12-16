import { describe, expect, it } from "vitest";
import { pesanGalatAuth } from "./pesan";

describe("pesanGalatAuth", () => {
  it("menerjemahkan kode galat yang dikenal", () => {
    expect(pesanGalatAuth({ code: "invalid_credentials" })).toMatch(/salah/i);
    expect(pesanGalatAuth({ code: "email_not_confirmed" })).toMatch(/konfirmasi/i);
    expect(pesanGalatAuth({ code: "user_already_exists" })).toMatch(/sudah terdaftar/i);
    expect(pesanGalatAuth({ code: "weak_password" })).toMatch(/password/i);
  });

  it("menangani rate limit berdasarkan status", () => {
    expect(pesanGalatAuth({ status: 429 })).toMatch(/terlalu banyak/i);
  });

  it("memakai pesan umum untuk galat tak dikenal", () => {
    expect(pesanGalatAuth({ code: "entah_apa", message: "raw english" })).toBe(
      "Terjadi kesalahan. Coba lagi.",
    );
    expect(pesanGalatAuth(null)).toBe("Terjadi kesalahan. Coba lagi.");
  });
});
