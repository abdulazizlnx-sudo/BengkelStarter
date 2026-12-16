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
