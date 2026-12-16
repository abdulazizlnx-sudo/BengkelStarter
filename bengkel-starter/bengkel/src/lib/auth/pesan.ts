type GalatAuth = {
  code?: string;
  status?: number;
  message?: string;
} | null | undefined;

/** Menerjemahkan galat Supabase Auth menjadi pesan berbahasa Indonesia. */
export function pesanGalatAuth(galat: GalatAuth): string {
  if (!galat) return "Terjadi kesalahan. Coba lagi.";

  switch (galat.code) {
    case "invalid_credentials":
      return "Email atau password salah.";
    case "email_not_confirmed":
      return "Email belum dikonfirmasi. Cek kotak masuk email kamu.";
    case "user_already_exists":
    case "email_exists":
      return "Email sudah terdaftar. Silakan masuk.";
    case "weak_password":
      return "Password terlalu lemah. Gunakan minimal 6 karakter.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Terlalu banyak percobaan. Coba lagi beberapa saat.";
    case "signup_disabled":
      return "Pendaftaran sedang ditutup.";
  }

  if (galat.status === 429) {
    return "Terlalu banyak percobaan. Coba lagi beberapa saat.";
  }

  return "Terjadi kesalahan. Coba lagi.";
}
