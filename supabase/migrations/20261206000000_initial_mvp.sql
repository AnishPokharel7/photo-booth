create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  partner_one_id uuid not null references public.profiles(id) on delete cascade,
  partner_two_id uuid references public.profiles(id) on delete set null,
  anniversary_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  created_by_user_id uuid references public.profiles(id) on delete set null,
  invite_token_hash text not null,
  status text not null default 'waiting' check (status in ('waiting','active','closed','expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create table if not exists public.room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  guest_session_id uuid,
  display_name text not null,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  last_seen_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  session_id uuid,
  created_by_user_id uuid references public.profiles(id) on delete set null,
  storage_path text,
  caption text,
  layout text not null default 'side_by_side',
  filter text not null default 'natural',
  captured_at timestamptz not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.photos enable row level security;

create policy "users read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "couple partners read couple" on public.couples
  for select using (auth.uid() = partner_one_id or auth.uid() = partner_two_id);

create policy "couple partners mutate couple" on public.couples
  for all using (auth.uid() = partner_one_id or auth.uid() = partner_two_id);

create policy "authorized couple photos" on public.photos
  for all using (
    exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );
