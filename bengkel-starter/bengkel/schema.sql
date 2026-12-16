-- Jalankan di Supabase SQL Editor (project baru).
create table bengkel (
  id uuid primary key default gen_random_uuid(),
  pemilik_id uuid not null unique references auth.users(id) on delete cascade,
  nama text not null check (length(trim(nama)) > 0),
  no_wa text not null check (no_wa ~ '^62[0-9]{8,13}$'),
  dibuat_at timestamptz not null default now()
);

create table pelanggan (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid not null references bengkel(id) on delete cascade,
  nama text not null check (length(trim(nama)) > 0),
  no_hp text not null check (no_hp ~ '^62[0-9]{8,13}$'),
  setuju_pengingat boolean not null default false,
  dibuat_at timestamptz not null default now(),
  unique (id, bengkel_id)
);

-- FK gabungan (x_id, bengkel_id) mencegah data menunjuk ke bengkel lain.
create table kendaraan (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid not null references bengkel(id) on delete cascade,
  pelanggan_id uuid not null,
  plat text not null check (plat ~ '^[A-Z0-9]{3,10}$'),
  model text,
  unique (id, bengkel_id),
  unique (bengkel_id, plat),
  foreign key (pelanggan_id, bengkel_id) references pelanggan(id, bengkel_id) on delete cascade
);

create table jenis_servis (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid not null references bengkel(id) on delete cascade,
  nama text not null,
  interval_hari int not null check (interval_hari > 0),
  unique (id, bengkel_id),
  unique (bengkel_id, nama)
);

create table servis (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid not null references bengkel(id) on delete cascade,
  kendaraan_id uuid not null,
  jenis_id uuid not null,
  tanggal date not null default (now() at time zone 'Asia/Jakarta')::date,
  km int check (km >= 0),
  biaya int not null default 0 check (biaya >= 0),
  tanggal_berikutnya date not null,
  dibuat_at timestamptz not null default now(),
  unique (id, bengkel_id),
  check (tanggal_berikutnya > tanggal),
  foreign key (kendaraan_id, bengkel_id) references kendaraan(id, bengkel_id) on delete cascade,
  foreign key (jenis_id, bengkel_id) references jenis_servis(id, bengkel_id)
);

create table pengingat (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid not null references bengkel(id) on delete cascade,
  servis_id uuid not null unique,
  dikirim_at timestamptz not null default now(),
  foreign key (servis_id, bengkel_id) references servis(id, bengkel_id) on delete cascade
);

create index on kendaraan (pelanggan_id);
create index on servis (kendaraan_id, jenis_id, tanggal desc);
create index on servis (bengkel_id, tanggal);

create function isi_tanggal_berikutnya() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.tanggal_berikutnya is null then
    select new.tanggal + interval_hari into new.tanggal_berikutnya
    from jenis_servis where id = new.jenis_id and bengkel_id = new.bengkel_id;
  end if;
  return new;
end $$;
create trigger trg_tanggal_berikutnya before insert on servis
for each row execute function isi_tanggal_berikutnya();

create function bengkel_saya() returns uuid
language sql stable security definer set search_path = public as
$$ select id from bengkel where pemilik_id = auth.uid() $$;

create function buat_bengkel(p_nama text, p_no_wa text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'harus login'; end if;
  insert into bengkel (pemilik_id, nama, no_wa)
  values (auth.uid(), p_nama, p_no_wa) returning id into v_id;
  insert into jenis_servis (bengkel_id, nama, interval_hari)
  values (v_id, 'Ganti oli', 60), (v_id, 'Servis rutin', 90);
  return v_id;
end $$;

alter table bengkel enable row level security;
create policy baca on bengkel for select to authenticated using (pemilik_id = auth.uid());
create policy ubah on bengkel for update to authenticated
  using (pemilik_id = auth.uid()) with check (pemilik_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['pelanggan','kendaraan','jenis_servis','servis','pengingat'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy milik_sendiri on %I for all to authenticated
      using (bengkel_id = bengkel_saya()) with check (bengkel_id = bengkel_saya())', t);
  end loop;
end $$;

-- security_invoker: view tetap tunduk pada RLS.
create view perlu_diingatkan with (security_invoker = true) as
select t.id as servis_id, t.bengkel_id, p.nama, p.no_hp, k.plat, j.nama as jenis, t.tanggal_berikutnya
from (
  select distinct on (kendaraan_id, jenis_id) *
  from servis order by kendaraan_id, jenis_id, tanggal desc, dibuat_at desc
) t
join kendaraan k on k.id = t.kendaraan_id
join pelanggan p on p.id = k.pelanggan_id
join jenis_servis j on j.id = t.jenis_id
where p.setuju_pengingat
  and t.tanggal_berikutnya <= (now() at time zone 'Asia/Jakarta')::date + 3
  and not exists (select 1 from pengingat r where r.servis_id = t.id);

revoke all on bengkel, pelanggan, kendaraan, jenis_servis, servis, pengingat, perlu_diingatkan from anon, authenticated;
grant select on bengkel, perlu_diingatkan to authenticated;
grant update (nama, no_wa) on bengkel to authenticated;
grant select, insert, update, delete on pelanggan, kendaraan, jenis_servis, servis, pengingat to authenticated;
revoke execute on function buat_bengkel(text, text), bengkel_saya() from public, anon;
grant execute on function buat_bengkel(text, text), bengkel_saya() to authenticated;
