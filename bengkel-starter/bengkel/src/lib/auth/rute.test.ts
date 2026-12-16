import { describe, expect, it } from "vitest";
import { alihkanRute, rutePublik } from "./rute";

describe("rutePublik", () => {
  it("menganggap halaman masuk, daftar, dan auth sebagai publik", () => {
    expect(rutePublik("/masuk")).toBe(true);
    expect(rutePublik("/daftar")).toBe(true);
    expect(rutePublik("/auth/konfirmasi")).toBe(true);
  });

  it("menganggap halaman lain sebagai butuh login", () => {
    expect(rutePublik("/")).toBe(false);
    expect(rutePublik("/onboarding")).toBe(false);
    expect(rutePublik("/masuk-lagi")).toBe(false);
  });
});

describe("alihkanRute", () => {
  it("mengarahkan tamu ke /masuk untuk halaman yang butuh login", () => {
    expect(alihkanRute("/", false)).toBe("/masuk");
    expect(alihkanRute("/onboarding", false)).toBe("/masuk");
  });

  it("membiarkan tamu mengakses halaman publik", () => {
    expect(alihkanRute("/masuk", false)).toBeNull();
    expect(alihkanRute("/daftar", false)).toBeNull();
    expect(alihkanRute("/auth/konfirmasi", false)).toBeNull();
  });

  it("mengarahkan pengguna yang sudah login dari /masuk dan /daftar ke /", () => {
    expect(alihkanRute("/masuk", true)).toBe("/");
    expect(alihkanRute("/daftar", true)).toBe("/");
  });

  it("membiarkan pengguna yang sudah login mengakses halaman lain", () => {
    expect(alihkanRute("/", true)).toBeNull();
    expect(alihkanRute("/onboarding", true)).toBeNull();
  });
});
