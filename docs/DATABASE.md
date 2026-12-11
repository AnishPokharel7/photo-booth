# Database Schema

## Overview

Together Booth uses Supabase PostgreSQL with Row Level Security (RLS) for all data access control.

## Current Status (2026-12-11 Audit)

**⚠️ MIGRATIONS NOT APPLIED** - Database tables do not exist yet. The migrations in `supabase/migrations/` must be applied before the application will function.

See `docs/SUPABASE_AUDIT.md` and `docs/SUPABASE_SETUP.md` for setup instructions.

## Tables

### profiles
User profiles linked to Supabase Auth users.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, FK → auth.users(id) |
| display_name | text | NOT NULL |
| avatar_path | text | NULL |
| created_at | timestamptz | NOT NULL, DEFAULT now() |
| updated_at | timestamptz | NOT NULL, DEFAULT now() |

**Indexes**: `idx_profiles_display_name` on `display_name`

**RLS**: Users can only access their own profile

### couples
Couple spaces linking two users.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| partner_one_id | uuid | NOT NULL, FK → profiles(id) |
| partner_two_id | uuid | FK → profiles(id), NULL |
| anniversary_date | date | NULL |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |
| constraint no_self_partnership | CHECK (partner_one_id != partner_two_id) |

**Indexes**:
- `idx_couples_partner_one` on `partner_one_id`
- `idx_couples_partner_two` on `partner_two_id`

**RLS**: Only partners can access their couple

### couple_invites
Invitations to join a couple space.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| couple_id | uuid | NOT NULL, FK → couples(id) |
| token_hash | text | NOT NULL (SHA-256) |
| created_by | uuid | NOT NULL, FK → profiles(id) |
| expires_at | timestamptz | NOT NULL |
| accepted_at | timestamptz | NULL |
| revoked_at | timestamptz | NULL |
| created_at | timestamptz | DEFAULT now() |

**Indexes**:
- `idx_couple_invites_couple` on `couple_id`
- `idx_couple_invites_token_hash` on `token_hash`
- `idx_couple_invites_expires` on `expires_at`

**RLS**: Only couple partners can manage invites

### rooms
Photobooth sessions.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| couple_id | uuid | FK → couples(id), NULL |
| created_by_user_id | uuid | FK → profiles(id), NULL |
| invite_token_hash | text | NOT NULL |
| status | text | CHECK (waiting/active/completed/closed/expired) |
| expires_at | timestamptz | NOT NULL |
| created_at | timestamptz | DEFAULT now() |
| closed_at | timestamptz | NULL |

**Indexes**:
- `idx_rooms_couple` on `couple_id`
- `idx_rooms_created_by` on `created_by_user_id`
- `idx_rooms_invite_token` on `invite_token_hash`
- `idx_rooms_status` on `status`
- `idx_rooms_expires` on `expires_at`

**RLS**: Creator, participants, or couple partners can access

### room_participants
Participants in a room (max 2 per room).

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| room_id | uuid | NOT NULL, FK → rooms(id) |
| user_id | uuid | FK → profiles(id), NULL |
| guest_session_id | uuid | NULL |
| display_name | text | NOT NULL |
| joined_at | timestamptz | DEFAULT now() |
| left_at | timestamptz | NULL |
| last_seen_at | timestamptz | DEFAULT now() |
| constraint one_active_session_per_room | UNIQUE (room_id, user_id) WHERE left_at IS NULL |

**Indexes**:
- `idx_room_participants_room` on `room_id`
- `idx_room_participants_user` on `user_id`
- `idx_room_participants_guest` on `guest_session_id`

**RLS**: Room participants, creator, or couple partners

### sessions
Photobooth sessions within a room.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| room_id | uuid | NOT NULL, FK → rooms(id) |
| started_at | timestamptz | DEFAULT now() |
| ended_at | timestamptz | NULL |
| capture_count | int | DEFAULT 0 |
| created_at | timestamptz | DEFAULT now() |

**Indexes**: `idx_sessions_room` on `room_id`

### photos
Captured photos.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| couple_id | uuid | FK → couples(id), NULL |
| session_id | uuid | FK → sessions(id), NULL |
| created_by_user_id | uuid | FK → profiles(id), NULL |
| storage_path | text | NULL |
| caption | text | NULL |
| layout | text | DEFAULT 'side_by_side' |
| filter | text | DEFAULT 'natural' |
| captured_at | timestamptz | NOT NULL |
| created_at | timestamptz | DEFAULT now() |
| deleted_at | timestamptz | NULL |

**Indexes**:
- `idx_photos_couple` on `couple_id`
- `idx_photos_session` on `session_id`
- `idx_photos_captured` on `captured_at DESC`
- `idx_photos_created_by` on `created_by_user_id`

**RLS**: Couple members only (or guest photos with couple_id=NULL)

### albums
Photo albums.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| couple_id | uuid | FK → couples(id) |
| title | text | NOT NULL |
| description | text | NULL |
| cover_photo_id | uuid | FK → photos(id), NULL |
| created_by_user_id | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

**Indexes**:
- `idx_albums_couple` on `couple_id`
- `idx_albums_cover` on `cover_photo_id`

**RLS**: Couple members only

### album_photos
Many-to-many relationship between albums and photos.

| Column | Type | Constraints |
|--------|------|-------------|
| album_id | uuid | FK → albums(id) |
| photo_id | uuid | FK → photos(id) |
| added_at | timestamptz | DEFAULT now() |
| PK | (album_id, photo_id) | |

**Indexes**: `idx_album_photos_photo` on `photo_id`

**RLS**: Couple members only

### photo_favorites
User favorites for photos.

| Column | Type | Constraints |
|--------|------|-------------|
| photo_id | uuid | FK → photos(id) |
| user_id | uuid | FK → profiles(id) |
| created_at | timestamptz | DEFAULT now() |
| PK | (photo_id, user_id) | |

**RLS**: Users manage their own favorites only

### captures
Photo capture records for rooms.

| Column | Type | Constraints |
|--------|------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() |
| room_id | uuid | FK → rooms(id) |
| initiator_id | uuid | NOT NULL |
| target_time | timestamptz | NOT NULL |
| status | text | CHECK (countdown/completed/cancelled) |
| created_at | timestamptz | DEFAULT now() |
| completed_at | timestamptz | NULL |

**Indexes**:
- `idx_captures_room` on `room_id`
- `idx_captures_status` on `status`

**RLS**: Room participants only

## Relationships

```
profiles (1) ──────< couples >────── (1) profiles
    │                    │
    │                    ├──────< couple_invites
    │                    │
    │                    ├──────< rooms
    │                    │         │
    │                    │         ├──────< room_participants
    │                    │         │         │
    │                    │         │         └── (profiles or guest_session)
    │                    │         │
    │                    │         ├──────< sessions
    │                    │         │         │
    │                    │         │         └──────< captures
    │                    │         │
    │                    │         └──────< room_participants
    │                    │
    │                    ├──────< photos
    │                    │         │
    │                    │         ├──────< photo_favorites
    │                    │         │
    │                    │         └──────< album_photos
    │                    │                   │
    │                    │                   └──────< albums
    │                    │                             │
    │                    │                             └──────< album_photos
    │                    │
    └──────< profiles (couple_invites created_by)
```

## Storage Buckets

### photos (private)
- Path pattern: `couples/{couple_id}/photos/{photo_id}.jpg`
- Access: Couple members only via signed URLs
- Max file: 10MB
- Types: image/jpeg, image/png, image/webp

### avatars (private)
- Path pattern: `avatars/{avatar_id}.jpg`
- Access: Owner only
- Max file: 2MB
- Types: image/jpeg, image/png

## RLS Policy Summary

| Table | Select | Insert | Update | Delete |
|-------|--------|--------|--------|--------|
| profiles | own | own | own | - |
| couples | partner | partner_one | partner | partner |
| couple_invites | partner | partner_one | partner_one | partner_one |
| rooms | participant/creator/partner | creator | creator/participant | creator |
| room_participants | participant/creator | self/guest | self | self |
| photos | couple/guest | creator/guest | creator/partner | creator/partner |
| albums | partner | partner | partner | partner |
| album_photos | partner | partner | - | partner |
| photo_favorites | own | own | - | own |
| captures | participant | participant | participant | - |

## Known Policy Issues (from Security Audit)

### 1. Room Participants Select Policy - BROKEN
**File:** `supabase/migrations/20261206000000_initial_mvp.sql` (line ~354-372)
**Issue:** Undefined alias `rp` in subquery
```sql
-- BROKEN:
or rp.user_id = auth.uid()  -- 'rp' not defined in this scope
```
**Fix:** Replace with `room_participants.user_id = auth.uid()`

### 2. Sessions Table - NO POLICIES
**Issue:** `sessions` table has RLS enabled but no policies defined
**Fix:** Add policies restricting to room participants

### 3. Couple Invites Insert - TOO RESTRICTIVE
**Issue:** Only `partner_one_id` can create invites
**Fix:** Allow either partner: `auth.uid() = c.partner_one_id OR auth.uid() = c.partner_two_id`

### 4. File Upload Validation - MISSING
**Location:** `server/src/services/photos.service.ts`, `profile.service.ts`
**Issue:** No file type, size, or dimension validation
**Required:** Add validation before upload

## Triggers

### updated_at Trigger
```sql
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Applied to: profiles, couples, albums
```

## Indexes

All foreign keys indexed. Additional indexes for common queries:
- `captured_at DESC` for photo feeds
- `expires_at` for room cleanup
- `token_hash` for invitation lookup
- `status` for room filtering

## Functions

### increment_capture_count
```sql
CREATE OR REPLACE FUNCTION increment_capture_count(session_id uuid)
RETURNS int LANGUAGE plpgsql AS $$
BEGIN
  UPDATE sessions SET capture_count = capture_count + 1 WHERE id = session_id;
  RETURN (SELECT capture_count FROM sessions WHERE id = session_id);
END;
$$;
```

## Storage Structure

```
photos/
├── couples/
│   └── {couple_id}/
│       └── photos/
│           └── {photo_id}.jpg

avatars/
├── {avatar_id}.jpg
```

## Backup Strategy

- Supabase handles automatic backups
- Point-in-time recovery available
- Export critical data via pg_dump if needed

## Migration Commands

```bash
# Generate new migration
supabase migration new migration_name

# Apply migrations locally
supabase db reset

# Push to remote
supabase db push

# Generate types
supabase gen types typescript --local > app/lib/supabase/types.ts
```