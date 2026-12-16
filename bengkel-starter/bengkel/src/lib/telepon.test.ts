import { describe, expect, it } from "vitest";
import { normalisasiNoWa } from "./telepon";

describe("normalisasiNoWa", () => {
  it("mengubah awalan 0 menjadi 62", () => {
    expect(normalisasiNoWa("081234567890")).toBe("6281234567890");
  });

  it("membuang spasi, strip, dan tanda kurung", () => {
    expect(normalisasiNoWa("0812-3456-7890")).toBe("6281234567890");
    expect(normalisasiNoWa("(0812) 3456 7890")).toBe("6281234567890");
  });

  it("menerima awalan +62 dan 62", () => {
    expect(normalisasiNoWa("+62 812-3456-7890")).toBe("6281234567890");
    expect(normalisasiNoWa("6281234567890")).toBe("6281234567890");
  });

  it("menerima nomor yang langsung diawali 8", () => {
    expect(normalisasiNoWa("81234567890")).toBe("6281234567890");
  });

  it("menolak input tidak valid", () => {
    expect(normalisasiNoWa("")).toBeNull();
    expect(normalisasiNoWa("0812abc")).toBeNull();
    expect(normalisasiNoWa("0212345678")).toBeNull();
    expect(normalisasiNoWa("0812")).toBeNull();
    expect(normalisasiNoWa("0812345678901234567")).toBeNull();
  });
});
