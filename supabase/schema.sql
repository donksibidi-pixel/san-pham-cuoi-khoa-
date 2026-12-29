create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.profiles (id uuid primary key references auth.users on delete cascade,
  name text not null check (length(name) <= 100), phone text default '', address text default '');
create table public.products (id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0 and name !~ '[<>"]'),
  category text not null check (category in ('omai','tra','banh','ngo','nuoc')),
  price int not null check (price > 0), compare_at_price int check (compare_at_price >= price),
  image text not null check (image ~ '^https://[^<>" ]+$'),
  weight text default '', short_description text default '', description text default '');

alter table public.admins enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
create policy "own admin row" on public.admins for select using (user_id = auth.uid());
create policy "own profile" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "read products" on public.products for select using (true);
create policy "admin adds" on public.products for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
grant select on public.products to anon, authenticated;
grant insert on public.products to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update on public.profiles to authenticated;

-- Cấp quyền quản trị (chạy SAU khi đã đăng ký tài khoản trên web):
-- insert into public.admins select id from auth.users where email = 'email-cua-ban@example.com';

alter table public.profiles add constraint phone_vn check (phone = '' or phone ~ '^(0|\+84)[35789][0-9]{8}$');
