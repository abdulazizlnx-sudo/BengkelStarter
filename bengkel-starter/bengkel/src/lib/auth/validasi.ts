const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailValid(email: string): boolean {
  return POLA_EMAIL.test(email.trim());
}

export const PANJANG_PASSWORD_MINIMAL = 6;
