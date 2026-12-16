const RUTE_TAMU = ["/masuk", "/daftar"];

function cocok(pathname: string, rute: string): boolean {
  return pathname === rute || pathname.startsWith(`${rute}/`);
}

export function rutePublik(pathname: string): boolean {
  return cocok(pathname, "/auth") || RUTE_TAMU.some((rute) => cocok(pathname, rute));
}

/**
 * Menentukan tujuan redirect di proxy.
 * Mengembalikan null kalau request boleh dilanjutkan.
 */
export function alihkanRute(pathname: string, sudahLogin: boolean): string | null {
  if (!sudahLogin && !rutePublik(pathname)) return "/masuk";
  if (sudahLogin && RUTE_TAMU.some((rute) => cocok(pathname, rute))) return "/";
  return null;
}

const TUJUAN_DEFAULT = "/onboarding";

/**
 * Memastikan target redirect setelah konfirmasi auth aman (satu origin).
 */
export function tujuanAman(
  next: string | null,
  requestUrl: string | URL,
): string {
  if (!next || !next.startsWith("/")) return TUJUAN_DEFAULT;
  try {
    const asal = new URL(requestUrl);
    const hasil = new URL(next, asal);
    if (hasil.origin !== asal.origin) return TUJUAN_DEFAULT;
    if (hasil.pathname.startsWith("//")) return TUJUAN_DEFAULT;
    return `${hasil.pathname}${hasil.search}${hasil.hash}`;
  } catch {
    return TUJUAN_DEFAULT;
  }
}
