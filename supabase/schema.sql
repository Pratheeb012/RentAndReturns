-- Rent & Return: Phase 1 + Phase 2 schema
-- Run in Supabase SQL Editor. Create the private 'product-photos' storage bucket separately
-- or use the Storage dashboard and keep it private.

create extension if not exists pgcrypto;

create table if not exists public.owner_listings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  mobile text not null,
  email text,
  category text not null,
  product_name text not null,
  details text,
  location text not null,
  expected_price numeric(12,2),
  price_unit text not null default 'day' check (price_unit in ('hour','day','week')),
  availability text,
  photo_paths text[] not null default '{}',
  status text not null default 'New' check (status in ('New','Under Review','Need More Details','Approved','Published','Rejected','Closed'))
);

create table if not exists public.rental_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  mobile text not null,
  email text,
  category text not null,
  product_name text not null,
  details text,
  location text not null,
  required_from date,
  required_to date,
  budget numeric(12,2),
  status text not null default 'New' check (status in ('New','Under Review','Need More Details','Approved','Published','Rejected','Closed'))
);

alter table public.owner_listings enable row level security;
alter table public.rental_requests enable row level security;

-- Public visitors may submit requests. They cannot read or update submissions.
create policy "Anyone can submit owner listings"
on public.owner_listings for insert to anon, authenticated with check (true);

create policy "Anyone can submit rental requests"
on public.rental_requests for insert to anon, authenticated with check (true);

-- Only authenticated admin users can view and manage submissions.
-- For production, restrict this further using an admin role/custom JWT claim.
create policy "Authenticated admins can read owner listings"
on public.owner_listings for select to authenticated using (true);
create policy "Authenticated admins can update owner listings"
on public.owner_listings for update to authenticated using (true) with check (true);
create policy "Authenticated admins can read rental requests"
on public.rental_requests for select to authenticated using (true);
create policy "Authenticated admins can update rental requests"
on public.rental_requests for update to authenticated using (true) with check (true);

-- Storage bucket: create 'product-photos' as PRIVATE in Supabase Storage.
-- Storage policies should allow anonymous uploads only to a constrained path/size policy
-- and reads only to authenticated admins. Review these before production deployment.
