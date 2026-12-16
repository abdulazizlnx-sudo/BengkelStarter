import { hariIniWib, parseTanggal } from "@/lib/servis/validasi";

const POLA_NO_HP = /^62[0-9]{8,13}$/;

export function buatPesan({
  nama,
  plat,
  jenis,
  bengkel,
}: {
  nama: string;
  plat: string;
  jenis: string;
  bengkel: string;
}): string {
  return `Halo ${nama}, motor ${plat} sudah waktunya ${jenis} di ${bengkel}. Mau mampir minggu ini? Balas STOP kalau tidak ingin diingatkan lagi.`;
}

export function buatLinkWa(noHp: string, pesan: string): string | null {
  if (!POLA_NO_HP.test(noHp)) {
    return null;
  }
  return `https://wa.me/${noHp}?text=${encodeURIComponent(pesan)}`;
}

/**
 * Mengembalikan selisih hari (ke - dari) untuk string YYYY-MM-DD berbasis Date.UTC.
 */
export function selisihHari(dari: string, ke: string): number {
  const awal = parseTanggal(dari);
  const akhir = parseTanggal(ke);
  if (!awal || !akhir) {
    throw new Error(`Tanggal tidak valid: ${dari} / ${ke}`);
  }
  const utcAwal = Date.UTC(awal.tahun, awal.bulan - 1, awal.hari);
  const utcAkhir = Date.UTC(akhir.tahun, akhir.bulan - 1, akhir.hari);
  return Math.round((utcAkhir - utcAwal) / 86_400_000);
}

export function labelJatuhTempo(
  tanggalBerikutnya: string,
  hariIni: string = hariIniWib(),
): string {
  const selisih = selisihHari(hariIni, tanggalBerikutnya);
  if (selisih < 0) {
    return `Terlambat ${Math.abs(selisih)} hari`;
  }
  if (selisih === 0) {
    return "Hari ini";
  }
  if (selisih === 1) {
    return "Besok";
  }
  return `${selisih} hari lagi`;
}
