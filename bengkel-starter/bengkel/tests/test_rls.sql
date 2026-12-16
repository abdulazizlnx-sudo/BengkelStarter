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
insert into pelanggan (bengkel_id, nama, no_hp, setuju_pengingat) values (:'a', 'Budi', '628222222222', true) returning id as p \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'a', :'p', 'B1234XY') returning id as k \gset
select id as j from jenis_servis where nama = 'Ganti oli' \gset
insert into servis (bengkel_id, kendaraan_id, jenis_id, tanggal) values (:'a', :'k', :'j', current_date - 90) returning id as s \gset
do $$ begin
  assert (select count(*) from perlu_diingatkan) = 1, 'harus muncul 1';
  assert (select tanggal_berikutnya - tanggal from servis) = 60, 'interval salah';
end $$;

set test.uid = '00000000-0000-0000-0000-00000000000b';
select buat_bengkel('Bengkel B', '628333333333') as b \gset
do $$ declare n int; begin
  assert (select count(*) from pelanggan) = 0, 'B melihat pelanggan A';
  assert (select count(*) from servis) = 0, 'B melihat servis A';
  assert (select count(*) from perlu_diingatkan) = 0, 'view bocor';
  update pelanggan set nama = 'x'; get diagnostics n = row_count; assert n = 0, 'B mengubah data A';
  delete from servis; get diagnostics n = row_count; assert n = 0, 'B menghapus data A';
end $$;
select harus_gagal(format('insert into pelanggan (bengkel_id,nama,no_hp) values (%L,''x'',''628444444444'')', :'a'));
select harus_gagal(format('insert into kendaraan (bengkel_id,pelanggan_id,plat) values (%L,%L,''B9999ZZ'')', :'b', :'p'));
select harus_gagal(format('insert into pengingat (bengkel_id,servis_id) values (%L,%L)', :'b', :'s'));
select set_config('test.a', :'a', false), set_config('test.j', :'j', false);
do $$ declare n int; begin
  assert (select count(*) from jenis_servis where bengkel_id = current_setting('test.a')::uuid) = 0, 'B melihat jenis_servis A';
  assert (select count(*) from jenis_servis where id = current_setting('test.j')::uuid) = 0, 'B melihat jenis_servis id A';
  update jenis_servis set interval_hari = 1 where bengkel_id = current_setting('test.a')::uuid;
  get diagnostics n = row_count; assert n = 0, 'B mengubah jenis_servis A';
  update jenis_servis set interval_hari = 1 where id = current_setting('test.j')::uuid;
  get diagnostics n = row_count; assert n = 0, 'B mengubah jenis_servis id A';
end $$;
select harus_gagal(format('insert into jenis_servis (bengkel_id,nama,interval_hari) values (%L,''Tune up'',30)', :'a'));
insert into pelanggan (bengkel_id, nama, no_hp) values (:'b', 'Pelanggan B', '628444444444') returning id as pb \gset
insert into kendaraan (bengkel_id, pelanggan_id, plat) values (:'b', :'pb', 'B8888BB') returning id as kb \gset
select harus_gagal(format('insert into servis (bengkel_id,kendaraan_id,jenis_id,tanggal,tanggal_berikutnya) values (%L,%L,%L,current_date,current_date + 30)', :'b', :'kb', :'j'));

set test.uid = '00000000-0000-0000-0000-00000000000a';
insert into pengingat (bengkel_id, servis_id) values (:'a', :'s');
do $$ begin assert (select count(*) from perlu_diingatkan) = 0, 'sudah dikirim tapi masih muncul'; end $$;

reset role; set role anon;
select harus_gagal('select * from pelanggan');
select harus_gagal('select buat_bengkel(''x'',''628555555555'')');
\echo SEMUA TEST LULUS
