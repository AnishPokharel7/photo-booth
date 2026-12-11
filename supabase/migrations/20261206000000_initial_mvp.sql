-- Together Booth Database Schema
-- Version: 1.0.0
-- Description: Initial MVP schema for Together Booth

-- Enable required extensions
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ============================================================================
-- PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_display_name on public.profiles(display_name);

-- ============================================================================
-- COUPLES
-- ============================================================================
create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  partner_one_id uuid not null references public.profiles(id) on delete cascade,
  partner_two_id uuid references public.profiles(id) on delete set null,
  anniversary_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_self_partnership check (partner_one_id != partner_two_id)
);

create index if not exists idx_couples_partner_one on public.couples(partner_one_id);
create index if not exists idx_couples_partner_two on public.couples(partner_two_id);

-- ============================================================================
-- COUPLE INVITES
-- ============================================================================
create table if not exists public.couple_invites (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  token_hash text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_couple_invites_couple on public.couple_invites(couple_id);
create index if not exists idx_couple_invites_token_hash on public.couple_invites(token_hash);
create index if not exists idx_couple_invites_expires on public.couple_invites(expires_at);

-- ============================================================================
-- ROOMS
-- ============================================================================
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  created_by_user_id uuid references public.profiles(id) on delete set null,
  invite_token_hash text not null,
  status text not null default 'waiting' check (status in ('waiting','active','completed','closed','expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create index if not exists idx_rooms_couple on public.rooms(couple_id);
create index if not exists idx_rooms_created_by on public.rooms(created_by_user_id);
create index if not exists idx_rooms_invite_token on public.rooms(invite_token_hash);
create index if not exists idx_rooms_status on public.rooms(status);
create index if not exists idx_rooms_expires on public.rooms(expires_at);

-- ============================================================================
-- ROOM PARTICIPANTS
-- ============================================================================
create table if not exists public.room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  guest_session_id text,
  display_name text not null,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  last_seen_at timestamptz not null default now()
);

create unique index if not exists one_active_session_per_room
  on public.room_participants (room_id, user_id)
  where left_at is null and user_id is not null;

create index if not exists idx_room_participants_room on public.room_participants(room_id);
create index if not exists idx_room_participants_user on public.room_participants(user_id);
create index if not exists idx_room_participants_guest on public.room_participants(guest_session_id);

-- ============================================================================
-- SESSIONS
-- ============================================================================
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  capture_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_sessions_room on public.sessions(room_id);

-- ============================================================================
-- PHOTOS
-- ============================================================================
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references public.couples(id) on delete cascade,
  session_id uuid references public.sessions(id) on delete set null,
  created_by_user_id uuid references public.profiles(id) on delete set null,
  storage_path text,
  caption text,
  layout text not null default 'side_by_side',
  filter text not null default 'natural',
  captured_at timestamptz not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_photos_couple on public.photos(couple_id);
create index if not exists idx_photos_session on public.photos(session_id);
create index if not exists idx_photos_captured on public.photos(captured_at desc);
create index if not exists idx_photos_created_by on public.photos(created_by_user_id);

-- ============================================================================
-- ALBUMS
-- ============================================================================
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  cover_photo_id uuid references public.photos(id) on delete set null,
  created_by_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_albums_couple on public.albums(couple_id);
create index if not exists idx_albums_cover on public.albums(cover_photo_id);

-- ============================================================================
-- ALBUM PHOTOS
-- ============================================================================
create table if not exists public.album_photos (
  album_id uuid not null references public.albums(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (album_id, photo_id)
);

create index if not exists idx_album_photos_photo on public.album_photos(photo_id);

-- ============================================================================
-- PHOTO FAVORITES
-- ============================================================================
create table if not exists public.photo_favorites (
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (photo_id, user_id)
);

-- ============================================================================
-- CAPTURES
-- ============================================================================
create table if not exists public.captures (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  initiator_id uuid not null,
  target_time timestamptz not null,
  status text not null default 'countdown' check (status in ('countdown','completed','cancelled')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_captures_room on public.captures(room_id);
create index if not exists idx_captures_status on public.captures(status);

alter table public.captures enable row level security;

create policy "captures_select_participant" on public.captures
  for select using (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = captures.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
  );

create policy "captures_insert_participant" on public.captures
  for insert with check (
    initiator_id = auth.uid()
    and exists (
      select 1 from public.room_participants rp
      where rp.room_id = captures.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
  );

create policy "captures_update_participant" on public.captures
  for update
  using (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = captures.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
  )
  with check (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = captures.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
  );

-- ============================================================================
-- PHOTO FAVORITES
-- ============================================================================

-- ============================================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================================
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger couples_updated_at
  before update on public.couples
  for each row execute function public.handle_updated_at();

create trigger albums_updated_at
  before update on public.albums
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_invites enable row level security;
alter table public.rooms enable row level security;
alter table public.room_participants enable row level security;
alter table public.sessions enable row level security;
alter table public.photos enable row level security;
alter table public.albums enable row level security;
alter table public.album_photos enable row level security;
alter table public.photo_favorites enable row level security;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- ============================================================================
-- COUPLES POLICIES
-- ============================================================================
create policy "couples_select_partner" on public.couples
  for select using (
    auth.uid() = partner_one_id or auth.uid() = partner_two_id
  );

create policy "couples_insert_partner_one" on public.couples
  for insert with check (
    auth.uid() = partner_one_id
    and partner_two_id is null
  );

-- ============================================================================
-- COUPLE INVITES POLICIES
-- ============================================================================
create policy "couple_invites_select_partner" on public.couple_invites
  for select using (
    exists (
      select 1 from public.couples c
      where c.id = couple_invites.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

create policy "couple_invites_insert_partner" on public.couple_invites
  for insert with check (
    created_by = auth.uid()
    and
    exists (
      select 1 from public.couples c
      where c.id = couple_invites.couple_id
        and auth.uid() = c.partner_one_id
    )
  );

create policy "couple_invites_update_partner" on public.couple_invites
  for update
  using (
    exists (
      select 1 from public.couples c
      where c.id = couple_invites.couple_id
        and auth.uid() = c.partner_one_id
    )
  )
  with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.couples c
      where c.id = couple_invites.couple_id
        and auth.uid() = c.partner_one_id
    )
  );

-- ============================================================================
-- ROOMS POLICIES
-- ============================================================================
create policy "rooms_select_participant" on public.rooms
  for select using (
    (rooms.couple_id is null and auth.uid() = rooms.created_by_user_id)
    or (
      rooms.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = rooms.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "rooms_insert_owner" on public.rooms
  for insert with check (
    auth.uid() = created_by_user_id
    and (
      couple_id is null
      or exists (
        select 1 from public.couples c
        where c.id = rooms.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "rooms_update_owner" on public.rooms
  for update
  using (
    (rooms.couple_id is null and auth.uid() = rooms.created_by_user_id)
    or (
      rooms.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = rooms.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  )
  with check (
    (
      rooms.couple_id is null
      and auth.uid() = rooms.created_by_user_id
    )
    or (
      rooms.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = rooms.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "rooms_delete_owner" on public.rooms
  for delete using (
    (rooms.couple_id is null and auth.uid() = rooms.created_by_user_id)
    or (
      rooms.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = rooms.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

-- ============================================================================
-- ROOM PARTICIPANTS POLICIES
-- ============================================================================
create policy "room_participants_select_room" on public.room_participants
  for select using (
    auth.uid() = room_participants.user_id
    or exists (
      select 1 from public.rooms r
      where r.id = room_participants.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );

-- Guest and participant writes are performed through server-side validation.
-- No direct client write policies are granted for room_participants.

-- ============================================================================
-- SESSIONS POLICIES
-- ============================================================================
create policy "sessions_select_participant" on public.sessions
  for select using (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = sessions.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
    or exists (
      select 1 from public.rooms r
      where r.id = sessions.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );

create policy "sessions_insert_participant" on public.sessions
  for insert with check (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = sessions.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
    or exists (
      select 1 from public.rooms r
      where r.id = sessions.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );

create policy "sessions_update_participant" on public.sessions
  for update
  using (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = sessions.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
    or exists (
      select 1 from public.rooms r
      where r.id = sessions.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = sessions.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
    or exists (
      select 1 from public.rooms r
      where r.id = sessions.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );

create policy "sessions_delete_participant" on public.sessions
  for delete using (
    exists (
      select 1 from public.room_participants rp
      where rp.room_id = sessions.room_id
        and rp.user_id = auth.uid()
        and rp.left_at is null
    )
    or exists (
      select 1 from public.rooms r
      where r.id = sessions.room_id
        and (
          (r.couple_id is null and r.created_by_user_id = auth.uid())
          or (
            r.couple_id is not null
            and exists (
              select 1 from public.couples c
              where c.id = r.couple_id
                and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );

-- ============================================================================
-- PHOTOS POLICIES
-- ============================================================================
create policy "photos_select_authorized" on public.photos
  for select using (
    (
      photos.couple_id is null
      and auth.uid() = photos.created_by_user_id
    )
    or (
      photos.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = photos.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "photos_insert_authorized" on public.photos
  for insert with check (
    auth.uid() = created_by_user_id
    and (
      couple_id is null
      or exists (
        select 1 from public.couples c
        where c.id = photos.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "photos_update_authorized" on public.photos
  for update
  using (
    (
      photos.couple_id is null
      and auth.uid() = photos.created_by_user_id
    )
    or (
      photos.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = photos.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  )
  with check (
    (
      photos.couple_id is null
      and auth.uid() = photos.created_by_user_id
    )
    or (
      photos.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = photos.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

create policy "photos_delete_authorized" on public.photos
  for delete using (
    (
      photos.couple_id is null
      and auth.uid() = photos.created_by_user_id
    )
    or (
      photos.couple_id is not null
      and exists (
        select 1 from public.couples c
        where c.id = photos.couple_id
          and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
      )
    )
  );

-- ============================================================================
-- ALBUMS POLICIES
-- ============================================================================
create policy "albums_select_couple" on public.albums
  for select using (
    exists (
      select 1 from public.couples c
      where c.id = albums.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

create policy "albums_insert_couple" on public.albums
  for insert with check (
    auth.uid() = created_by_user_id
    and exists (
      select 1 from public.couples c
      where c.id = albums.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
    and (
      albums.cover_photo_id is null
      or exists (
        select 1 from public.photos p
        where p.id = albums.cover_photo_id
          and p.couple_id = albums.couple_id
      )
    )
  );

create policy "albums_update_couple" on public.albums
  for update
  using (
    exists (
      select 1 from public.couples c
      where c.id = albums.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  )
  with check (
    exists (
      select 1 from public.couples c
      where c.id = albums.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
    and (
      albums.cover_photo_id is null
      or exists (
        select 1 from public.photos p
        where p.id = albums.cover_photo_id
          and p.couple_id = albums.couple_id
      )
    )
  );

create policy "albums_delete_couple" on public.albums
  for delete using (
    exists (
      select 1 from public.couples c
      where c.id = albums.couple_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

-- ============================================================================
-- ALBUM PHOTOS POLICIES
-- ============================================================================
create policy "album_photos_select_couple" on public.album_photos
  for select using (
    exists (
      select 1 from public.albums a
      join public.couples c on c.id = a.couple_id
      where a.id = album_photos.album_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
    and exists (
      select 1 from public.photos p
      join public.albums a on a.couple_id = p.couple_id
      where p.id = album_photos.photo_id
        and a.id = album_photos.album_id
    )
  );

create policy "album_photos_insert_couple" on public.album_photos
  for insert with check (
    exists (
      select 1 from public.albums a
      join public.couples c on c.id = a.couple_id
      where a.id = album_photos.album_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
    and exists (
      select 1 from public.photos p
      join public.albums a on a.couple_id = p.couple_id
      where p.id = album_photos.photo_id
        and a.id = album_photos.album_id
    )
  );

create policy "album_photos_delete_couple" on public.album_photos
  for delete using (
    exists (
      select 1 from public.albums a
      join public.couples c on c.id = a.couple_id
      where a.id = album_photos.album_id
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

-- ============================================================================
-- PHOTO FAVORITES POLICIES
-- ============================================================================
create policy "favorites_select_own" on public.photo_favorites
  for select using (auth.uid() = user_id);

create policy "favorites_insert_own" on public.photo_favorites
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.photos p
      where p.id = photo_favorites.photo_id
    )
  );

create policy "favorites_delete_own" on public.photo_favorites
  for delete using (auth.uid() = user_id);

-- ============================================================================
-- PRIVATE PHOTO STORAGE
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do update set public = false;

create policy "couple_photos_select_members" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'photos'
    and split_part(name, '/', 1) = 'couples'
    and split_part(name, '/', 3) = 'photos'
    and split_part(name, '/', 4) <> ''
    and split_part(name, '/', 5) = ''
    and exists (
      select 1 from public.couples c
      where c.id::text = split_part(name, '/', 2)
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

create policy "couple_photos_insert_members" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos'
    and split_part(name, '/', 1) = 'couples'
    and split_part(name, '/', 3) = 'photos'
    and split_part(name, '/', 4) <> ''
    and split_part(name, '/', 5) = ''
    and exists (
      select 1 from public.couples c
      where c.id::text = split_part(name, '/', 2)
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

create policy "couple_photos_update_members" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'photos'
    and split_part(name, '/', 1) = 'couples'
    and split_part(name, '/', 3) = 'photos'
    and split_part(name, '/', 4) <> ''
    and split_part(name, '/', 5) = ''
    and exists (
      select 1 from public.couples c
      where c.id::text = split_part(name, '/', 2)
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  )
  with check (
    bucket_id = 'photos'
    and split_part(name, '/', 1) = 'couples'
    and split_part(name, '/', 3) = 'photos'
    and split_part(name, '/', 4) <> ''
    and split_part(name, '/', 5) = ''
    and exists (
      select 1 from public.couples c
      where c.id::text = split_part(name, '/', 2)
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );

create policy "couple_photos_delete_members" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'photos'
    and split_part(name, '/', 1) = 'couples'
    and split_part(name, '/', 3) = 'photos'
    and split_part(name, '/', 4) <> ''
    and split_part(name, '/', 5) = ''
    and exists (
      select 1 from public.couples c
      where c.id::text = split_part(name, '/', 2)
        and (auth.uid() = c.partner_one_id or auth.uid() = c.partner_two_id)
    )
  );