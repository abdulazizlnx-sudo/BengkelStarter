import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function bacaUkuranPng(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  expect(buf.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe("PWA manifest dan ikon", () => {
  const publicDir = path.resolve(process.cwd(), "public");

  it("mengembalikan metadata manifest installable yang lengkap", () => {
    const data = manifest();

    expect(data.name).toBe("Pengingat Servis Bengkel");
    expect(data.short_name).toBe("Servis Bengkel");
    expect(data.start_url).toBe("/");
    expect(data.scope).toBe("/");
    expect(data.display).toBe("standalone");
    expect(data.lang).toBe("id");
    expect(data.background_color).toBe("#ffffff");
    expect(data.theme_color).toBe("#171717");
  });

  it("menyertakan ikon 192x192, 512x512, dan maskable 512x512 yang valid di public", () => {
    const data = manifest();
    const icons = data.icons ?? [];

    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        }),
        expect.objectContaining({
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        }),
        expect.objectContaining({
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        }),
      ]),
    );

    for (const icon of icons) {
      const relativePath = icon.src.replace(/^\/+/, "");
      const filePath = path.join(publicDir, relativePath);
      expect(fs.existsSync(filePath)).toBe(true);

      const { width, height } = bacaUkuranPng(filePath);
      expect(`${width}x${height}`).toBe(icon.sizes);
    }
  });

  it("memiliki apple-touch-icon 180x180 yang valid di public", () => {
    const appleIconPath = path.join(publicDir, "apple-touch-icon.png");
    expect(fs.existsSync(appleIconPath)).toBe(true);
    expect(bacaUkuranPng(appleIconPath)).toEqual({ width: 180, height: 180 });
  });

  it("memiliki service worker minimal /sw.js yang hanya meng-cache ikon statis", () => {
    const swPath = path.join(publicDir, "sw.js");
    expect(fs.existsSync(swPath)).toBe(true);

    const sw = fs.readFileSync(swPath, "utf8");
    expect(sw).toContain('addEventListener("install"');
    expect(sw).toContain('addEventListener("activate"');
    expect(sw).toContain('addEventListener("fetch"');
    expect(sw).toContain("/icons/icon-192x192.png");
    expect(sw).toContain("/icons/icon-512x512.png");
    expect(sw).toContain("/icons/icon-maskable-512x512.png");
    expect(sw).toContain("/apple-touch-icon.png");
  });
});
