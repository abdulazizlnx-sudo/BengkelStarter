export type RingkasanRekap = {
  jumlah: number;
  total: number;
};

export function ringkasRekap(
  baris: ReadonlyArray<{ biaya: number }>,
): RingkasanRekap {
  let total = 0;
  for (const item of baris) {
    total += item.biaya;
  }
  return {
    jumlah: baris.length,
    total,
  };
}
