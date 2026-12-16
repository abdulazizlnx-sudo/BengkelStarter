\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

set role authenticated;
set test.uid = '00000000-0000-0000-0000-00000000000a';
select buat_bengkel('Bengkel A', '628111111111') as a \gset
select set_config('test.a', :'a', false);
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'a', 'Andi', '628211111111', true) returning id as pa \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'pa', 'B1111AA') returning id as ka \gset
select id as ja from jenis_servis where bengkel_id = :'a' and nama = 'Ganti oli' \gset

-- a) Servis bertanggal hari ini (WIB) dihitung; servis kemarin dan besok tidak.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, biaya)
values (:'a', :'ka', :'ja', (now() at time zone 'Asia/Jakarta')::date, 50000)
returning id as s_hari_ini_1 \gset
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, biaya)
values (:'a', :'ka', :'ja', (now() at time zone 'Asia/Jakarta')::date, 0)
returning id as s_hari_ini_2 \gset
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, biaya)
values (:'a', :'ka', :'ja', (now() at time zone 'Asia/Jakarta')::date + 1, 75000)
returning id as s_besok \gset

-- b) Servis yang DIBUAT hari ini (dibuat_at default now()) tapi bertanggal kemarin tidak dihitung.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, biaya)
values (:'a', :'ka', :'ja', (now() at time zone 'Asia/Jakarta')::date - 1, 100000)
returning id as s_kemarin \gset

do $$
declare
  v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
  v_a uuid := current_setting('test.a')::uuid;
  v_jumlah bigint;
  v_total bigint;
begin
  select count(*), coalesce(sum(biaya), 0)
  into v_jumlah, v_total
  from servis
  where bengkel_id = v_a and tanggal = v_hari_ini;

  assert v_jumlah = 2, format('a/b) jumlah salah: %s', v_jumlah);
  assert v_total = 50000, format('a/b) total salah: %s', v_total);
end $$;

-- c) Bengkel B melihat 0 servis dan total 0 untuk tanggal yang sama (isolasi).
set test.uid = '00000000-0000-0000-0000-00000000000b';
select buat_bengkel('Bengkel B', '628333333333') as b \gset
select set_config('test.b', :'b', false);

do $$
declare
  v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
  v_b uuid := current_setting('test.b')::uuid;
  v_jumlah bigint;
  v_total bigint;
begin
  select count(*), coalesce(sum(biaya), 0)
  into v_jumlah, v_total
  from servis
  where bengkel_id = v_b and tanggal = v_hari_ini;

  assert v_jumlah = 0, format('c) bengkel B melihat servis lain: %s', v_jumlah);
  assert v_total = 0, format('c) bengkel B melihat total lain: %s', v_total);
end $$;

-- d) Servis yang dihapus tidak ikut terhitung.
set test.uid = '00000000-0000-0000-0000-00000000000a';
delete from servis where id = :'s_hari_ini_1';

do $$
declare
  v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
  v_a uuid := current_setting('test.a')::uuid;
  v_jumlah bigint;
  v_total bigint;
begin
  select count(*), coalesce(sum(biaya), 0)
  into v_jumlah, v_total
  from servis
  where bengkel_id = v_a and tanggal = v_hari_ini;

  assert v_jumlah = 1, format('d) jumlah setelah hapus salah: %s', v_jumlah);
  assert v_total = 0, format('d) total setelah hapus salah: %s', v_total);
end $$;

\echo SEMUA TEST REKAP LULUS
