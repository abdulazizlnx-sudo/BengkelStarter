# SPEC: Pengingat Servis Bengkel Motor (MVP)

## Masalah
Pelanggan lupa servis. Hasil yang dijual: pelanggan balik lagi.

## Pengguna
Pemilik bengkel (satu akun per bengkel di MVP).

## Alur
1. Daftar/login, isi nama dan nomor WA bengkel (fungsi `buat_bengkel`).
2. Tambah pelanggan (nama, nomor HP, persetujuan diingatkan) dan motornya (plat, merk/model).
3. Input servis: jenis, tanggal, km, biaya. Tanggal berikutnya terisi otomatis dari interval jenis servis, bisa diubah.
4. Halaman "Perlu diingatkan" (view `perlu_diingatkan`): jatuh tempo sampai 3 hari ke depan.
5. Tombol WA membuka wa.me dengan pesan terisi. Setelah kembali, pemilik tap "Sudah dikirim" (insert ke `pengingat`).
6. Riwayat servis per plat.
7. Rekap harian: jumlah servis dan total biaya hari ini.

## Aturan
- Hanya pelanggan yang setuju yang muncul di daftar pengingat.
- Hanya servis TERBARU per motor per jenis yang dihitung.
- Nomor HP disimpan format 62xxxxxxxxxx.
- Plat disimpan huruf besar tanpa spasi.
- Zona waktu: Asia/Jakarta.

## Template pesan
"Halo {nama}, motor {plat} sudah waktunya {jenis} di {bengkel}. Mau mampir minggu ini? Balas STOP kalau tidak ingin diingatkan lagi."
Balasan STOP diproses manual: matikan persetujuan pelanggan.

## Di luar scope
Stok sparepart, akuntansi, booking online, API WhatsApp resmi, multi-karyawan.

## Selesai kalau
Pemilik bisa input servis di HP dalam waktu sekitar 1 menit, dan bengkel A tidak bisa melihat atau mengubah data bengkel B.
