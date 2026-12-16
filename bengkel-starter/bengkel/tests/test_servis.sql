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
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'a', 'Andi Setuju', '628211111111', true) returning id as p_setuju \gset
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'a', 'Budi Tolak', '628222222222', false) returning id as p_tolak \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'p_setuju', 'B1111AA') returning id as k1 \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'p_tolak', 'B2222BB') returning id as k2 \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'p_setuju', 'B3333CC') returning id as k3 \gset
select id as j_oli from jenis_servis where bengkel_id = :'a' and nama = 'Ganti oli' \gset
select id as j_rutin from jenis_servis where bengkel_id = :'a' and nama = 'Servis rutin' \gset

-- a) Servis tanpa tanggal_berikutnya terisi tanggal + interval_hari jenisnya (60 hari).
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal)
values (:'a', :'k1', :'j_oli', (now() at time zone 'Asia/Jakarta')::date - 100)
returning id as s_lama \gset
select set_config('test.s_lama', :'s_lama', false);
do $$
declare
  v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
  v_berikut date;
  v_selisih int;
begin
  select tanggal_berikutnya, tanggal_berikutnya - tanggal
  into v_berikut, v_selisih
  from servis where id = current_setting('test.s_lama')::uuid;
  assert v_selisih = 60, 'a) interval trigger salah';
  assert v_berikut = v_hari_ini - 40, 'a) tanggal_berikutnya tidak sesuai';
end $$;

-- b) tanggal_berikutnya <= tanggal ditolak constraint.
select harus_gagal(format(
  'insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,date ''2026-12-10'',date ''2026-12-10'')',
  :'a', :'k1', :'j_oli'
));
select harus_gagal(format(
  'insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,date ''2026-12-10'',date ''2026-12-09'')',
  :'a', :'k1', :'j_oli'
));

-- c) Servis yang menunjuk kendaraan atau jenis milik bengkel lain ditolak.
set test.uid = '00000000-0000-0000-0000-00000000000b';
select buat_bengkel('Bengkel B', '628333333333') as b \gset
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'b', 'Citra', '628344444444', true) returning id as pb \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'b', :'pb', 'D4444DD') returning id as kb \gset
select id as jb from jenis_servis where bengkel_id = :'b' and nama = 'Ganti oli' \gset
select harus_gagal(format(
  'insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,current_date,current_date + 30)',
  :'b', :'k1', :'jb'
));
select harus_gagal(format(
  'insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,current_date,current_date + 30)',
  :'b', :'kb', :'j_oli'
));
select harus_gagal(format(
  'insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,current_date,current_date + 30)',
  :'a', :'kb', :'jb'
));

-- d) View perlu_diingatkan.
set test.uid = '00000000-0000-0000-0000-00000000000a';
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 1, 'd) s_lama seharusnya jatuh tempo sebelum ada servis baru';
end $$;

insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k1', :'j_oli',
  (now() at time zone 'Asia/Jakarta')::date,
  (now() at time zone 'Asia/Jakarta')::date + 60
)
returning id as s_baru \gset
select set_config('test.s_baru', :'s_baru', false);

do $$ begin
  assert (select count(*) from perlu_diingatkan) = 0, 'd) servis lama masih muncul walau sudah ada servis lebih baru';
end $$;

-- Pelanggan tidak setuju yang sudah jatuh tempo tetap tidak muncul.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k2', :'j_oli',
  (now() at time zone 'Asia/Jakarta')::date - 70,
  (now() at time zone 'Asia/Jakarta')::date - 10
);
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 0, 'd) pelanggan tidak setuju muncul di pengingat';
end $$;

-- tanggal_berikutnya > hari ini + 3 tidak muncul.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k3', :'j_oli',
  (now() at time zone 'Asia/Jakarta')::date - 5,
  (now() at time zone 'Asia/Jakarta')::date + 4
);
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 0, 'd) tanggal_berikutnya > hari ini + 3 muncul';
end $$;

-- Tepat hari ini + 3 muncul.
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal, tanggal_berikutnya)
values (
  :'a', :'k3', :'j_rutin',
  (now() at time zone 'Asia/Jakarta')::date - 5,
  (now() at time zone 'Asia/Jakarta')::date + 3
)
returning id as s_tepat \gset
select set_config('test.s_tepat', :'s_tepat', false);
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 1, 'd) tepat hari ini + 3 tidak muncul';
  assert (select servis_id from perlu_diingatkan limit 1) = current_setting('test.s_tepat')::uuid, 'd) servis_id salah';
end $$;

-- e) Mengubah interval_hari jenis tidak mengubah tanggal_berikutnya servis lama.
update jenis_servis set interval_hari = 15 where id = :'j_oli';
do $$
declare v_hari_ini date := (now() at time zone 'Asia/Jakarta')::date;
begin
  assert (select tanggal_berikutnya from servis where id = current_setting('test.s_lama')::uuid) = v_hari_ini - 40,
    'e) s_lama berubah setelah update interval_hari';
  assert (select tanggal_berikutnya from servis where id = current_setting('test.s_baru')::uuid) = v_hari_ini + 60,
    'e) s_baru berubah setelah update interval_hari';
end $$;

\echo SEMUA TEST SERVIS LULUS
