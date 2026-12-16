import { describe, expect, it } from "vitest";
import { emailValid } from "./validasi";

describe("emailValid", () => {
  it("menerima email yang wajar", () => {
    expect(emailValid("pemilik@bengkel.id")).toBe(true);
    expect(emailValid("  pemilik@bengkel.id  ")).toBe(true);
  });

  it("menolak email tidak valid", () => {
    expect(emailValid("")).toBe(false);
    expect(emailValid("bukan-email")).toBe(false);
    expect(emailValid("pemilik@bengkel")).toBe(false);
    expect(emailValid("pemilik @bengkel.id")).toBe(false);
  });
});
