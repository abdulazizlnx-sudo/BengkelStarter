import { describe, expect, it } from "vitest";
import {
  buatLinkWa,
  buatPesan,
  labelJatuhTempo,
  selisihHari,
} from "./pesan";

describe("buatPesan", () => {
  it("menghasilkan pesan persis sesuai template SPEC", () => {
    const pesan = buatPesan({
      nama: "Budi",
      plat: "B1234ABC",
      jenis: "Ganti oli",
      bengkel: "Bengkel Maju",
    });

    expect(pesan).toBe(
      "Halo Budi, motor B1234ABC sudah waktunya Ganti oli di Bengkel Maju. Mau mampir minggu ini? Balas STOP kalau tidak ingin diingatkan lagi.",
    );
  });

  it("aman terhadap karakter khusus seperti $& pada nilai pengguna", () => {
    const pesan = buatPesan({
      nama: "A & B $& ? # %  😊",
      plat: "B1234XY",
      jenis: "Servis rutin",
      bengkel: "Bengkel $1",
    });

    expect(pesan).toBe(
      "Halo A & B $& ? # %  😊, motor B1234XY sudah waktunya Servis rutin di Bengkel $1. Mau mampir minggu ini? Balas STOP kalau tidak ingin diingatkan lagi.",
    );
  });
});

describe("buatLinkWa", () => {
  it("menolak format nomor HP selain 62xxxxxxxxxx", () => {
    const pesan = "Halo";
    expect(buatLinkWa("081234567890", pesan)).toBeNull();
    expect(buatLinkWa("+6281234567890", pesan)).toBeNull();
    expect(buatLinkWa("62812", pesan)).toBeNull();
    expect(buatLinkWa("", pesan)).toBeNull();
    expect(buatLinkWa("62812abc", pesan)).toBeNull();
  });

  it("menghasilkan URL wa.me valid dan dapat di-decodeURIComponent kembali ke pesan asli", () => {
    const pesanAsli = buatPesan({
      nama: "Budi & Siti? #1 100% $&  🛵",
      plat: "B1234ABC",
      jenis: "Ganti oli",
      bengkel: "Bengkel Jaya  Abadi",
    });

    const url = buatLinkWa("6281234567890", pesanAsli);
    expect(url).not.toBeNull();
    expect(url?.startsWith("https://wa.me/6281234567890?text=")).toBe(true);

    const encoded = url?.split("?text=")[1] ?? "";
    expect(decodeURIComponent(encoded)).toBe(pesanAsli);
  });
});

describe("selisihHari dan labelJatuhTempo", () => {
  it("menghasilkan label terlambat, hari ini, besok, dan beberapa hari lagi", () => {
    expect(labelJatuhTempo("2026-12-12", "2026-12-17")).toBe(
      "Terlambat 5 hari",
    );
    expect(labelJatuhTempo("2026-12-17", "2026-12-17")).toBe("Hari ini");
    expect(labelJatuhTempo("2026-12-18", "2026-12-17")).toBe("Besok");
    expect(labelJatuhTempo("2026-12-20", "2026-12-17")).toBe("3 hari lagi");
  });

  it("menghitung selisih lintas bulan dan lintas tahun dengan benar", () => {
    expect(selisihHari("2026-02-27", "2026-03-02")).toBe(3);
    expect(labelJatuhTempo("2026-03-02", "2026-02-27")).toBe("3 hari lagi");

    expect(selisihHari("2024-02-28", "2024-03-01")).toBe(2);
    expect(labelJatuhTempo("2024-03-01", "2024-02-28")).toBe("2 hari lagi");

    expect(selisihHari("2026-12-30", "2027-01-02")).toBe(3);
    expect(labelJatuhTempo("2027-01-02", "2026-12-30")).toBe("3 hari lagi");
    expect(labelJatuhTempo("2026-12-30", "2027-01-02")).toBe(
      "Terlambat 3 hari",
    );
  });
});
