\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
create function public.harus_gagal(q text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'OK ditolak: %', sqlerrm; return; end;
  raise exception 'BOCOR, seharusnya gagal: %', q;
end $$;

set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
select buat_bengkel('Bengkel A', '628111111111') as a \gset
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'a', 'Budi', '628211111111', true) returning id as p \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'p', 'B1234AA') returning id as k \gset
select id as j from jenis_servis where bengkel_id = :'a' and nama = 'Ganti oli' \gset

-- a) Servis jatuh tempo muncul di perlu_diingatkan; setelah insert ke pengingat, hilang dari view.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k', :'j',
  (now() at time zone 'Asia/Jakarta')::date - 120,
  (now() at time zone 'Asia/Jakarta')::date - 60
)
returning id as s_lama \gset
select set_config('test.s_lama', :'s_lama', false);

do $$ begin
  assert (select count(*) from perlu_diingatkan) = 1, 'a) servis jatuh tempo harus muncul';
  assert (select servis_id from perlu_diingatkan limit 1) = current_setting('test.s_lama')::uuid, 'a) servis_id salah';
end $$;

insert into pengingat (bengkel_id, servis_id) values (:'a', :'s_lama');
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 0, 'a) sudah ditandai tapi masih muncul';
end $$;

-- b) Insert pengingat kedua untuk servis_id yang sama ditolak (unique).
select harus_gagal(format(
  'insert into pengingat (bengkel_id, servis_id) values (%L, %L)',
  :'a', :'s_lama'
));

-- c) Bengkel B tidak bisa insert pengingat untuk servis milik A (baik pakai bengkel_id B maupun A).
set test.uid = '00000000-0000-0000-0000-00000000000b';
select buat_bengkel('Bengkel B', '628333333333') as b \gset

-- d) Servis lama sudah ditandai terkirim; servis BARU motor+jenis sama dibuat dan jatuh tempo -> muncul lagi di view.
set test.uid = '00000000-0000-0000-0000-00000000000a';
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k', :'j',
  (now() at time zone 'Asia/Jakarta')::date - 60,
  (now() at time zone 'Asia/Jakarta')::date
)
returning id as s_baru \gset
select set_config('test.s_baru', :'s_baru', false);

do $$ begin
  assert (select count(*) from perlu_diingatkan) = 1, 'd) servis baru jatuh tempo harus muncul lagi';
  assert (select servis_id from perlu_diingatkan limit 1) = current_setting('test.s_baru')::uuid, 'd) harus servis_id baru';
end $$;

-- Verifikasi c) terhadap servis A yang belum ditandai (harus ditolak FK dan RLS, bukan sekadar unique).
set test.uid = '00000000-0000-0000-0000-00000000000b';
select harus_gagal(format(
  'insert into pengingat (bengkel_id, servis_id) values (%L, %L)',
  :'b', :'s_baru'
));
select harus_gagal(format(
  'insert into pengingat (bengkel_id, servis_id) values (%L, %L)',
  :'a', :'s_baru'
));
set test.uid = '00000000-0000-0000-0000-00000000000a';

-- e) Hapus servis yang sudah ditandai ikut menghapus pengingatnya (cascade), tidak ada baris yatim.
do $$ begin
  assert (select count(*) from pengingat where servis_id = current_setting('test.s_lama')::uuid) = 1, 'e) pengingat awal harus ada';
end $$;
delete from servis where id = :'s_lama';
do $$ begin
  assert (select count(*) from pengingat where servis_id = current_setting('test.s_lama')::uuid) = 0, 'e) pengingat yatim masih ada';
  assert (select count(*) from pengingat) = 0, 'e) jumlah pengingat seharusnya 0';
end $$;

\echo SEMUA TEST PENGINGAT LULUS
