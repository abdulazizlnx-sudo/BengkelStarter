# AGENTS.md: aturan untuk semua AI

Baca SPEC.md, schema.sql, dan TASKS.md sebelum menulis kode.

## Stack
Next.js (App Router) + TypeScript + Tailwind, Supabase (Auth + Postgres), PWA.

## Aturan kerja
- Satu tiket dari TASKS.md = satu branch = satu AI.
- Jangan edit file yang sedang dikerjakan branch lain.
- Merge ke main hanya kalau lint, typecheck, dan test hijau.
- Jangan menambah fitur di luar SPEC.md. Kalau ragu, tanya pemilik proyek.

## Butuh persetujuan manusia sebelum merge
- Perubahan schema.sql atau migrasi database.
- Perubahan auth atau RLS.
- Apa pun yang mengirim pesan ke pelanggan.

## Keamanan
- Kunci service_role tidak boleh ada di kode klien atau di repo.
- Semua tabel baru wajib punya bengkel_id, RLS, dan test isolasi antar bengkel.
- Data pelanggan asli tidak dipakai untuk testing.

## UI
Bahasa Indonesia, dirancang untuk layar HP, tombol besar, input sesedikit mungkin.
