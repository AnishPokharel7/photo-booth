# Supabase Production Connection Audit Report

**Date:** 2026-12-11  
**Project:** Together Booth  
**Supabase Project:** `bwgjszokpchuahzaeaom`  
**Auditor:** Production Stabilization Task

---

## Executive Summary

| Service | Connection | Verification Method | Status |
|---------|------------|---------------------|--------|
| Supabase Auth | ✅ PASS | `auth.getSession()` | Connected |
| PostgreSQL Database | ❌ FAIL | Table queries return "Could not find table in schema cache" | **Tables not created** |
| Storage | ✅ PASS | Bucket creation, upload, signed URLs | Buckets created |
| Realtime | ✅ PASS | Channel subscription test | Connected |
| Express API | ✅ PASS | Health check, CORS, auth middleware | Running on :4000 |
| Next.js Frontend | ✅ PASS | HTTP GET / returns landing page | Running on :3000 |

**Overall Status:** Supabase services are reachable and credentials are valid, but **database migrations have not been applied**, making the application non-functional for core features.

---

## 1. Architecture Verification

### Actual Architecture
- **Frontend:** Next.js 16.5.0 (App Router) on port 3000
- **Backend:** Express.js 4.21.0 on port 4000 (`/api/v1` prefix)
- **Supabase:** Auth, PostgreSQL, Storage, Realtime
- **Auth Flow:** Supabase Auth (browser) → Access Token → Express middleware validates via `admin.auth.getUser(token)`

### Confirmed Components
- `@supabase/ssr` for Next.js cookie-based auth
- `@supabase/supabase-js` for server/admin operations
- Express middleware `authenticate` validates Bearer tokens against Supabase Auth
- API client attaches `Authorization: Bearer <access_token>` to requests

---



### Frontend (.env.local) ✅ Configured
| Variable | Value | Status |
|----------|-------|--------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | ✅ Set |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://bwgjszokpchuahzaeaom.supabase.co` | ✅ Set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_zvssu3SqyaycFSTfRpcavg_ZpT0hyXn` | ✅ Set |
| `SUPABASE_SERVICE_ROLE_KEY` | `[REDACTED]` | Rotate this exposed credential in the Supabase Dashboard |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | ✅ Set |

### Backend (server/.env) ✅ Configured
| Variable | Value | Status |
|----------|-------|--------|
| `PORT` | `4000` | ✅ Set |
| `NODE_ENV` | `development` | ✅ Set |
| `FRONTEND_URL` | `http://localhost:3000` | ✅ Set |
| `APP_BASE_URL` | `http://localhost:3000` | ✅ Set |
| `SUPABASE_URL` | `https://bwgjszokpchuahzaeaom.supabase.co` | ✅ Set |
| `SUPABASE_ANON_KEY` | `sb_publishable_zvssu3SqyaycFSTfRpcavg_ZpT0hyXn` | ✅ Set |
| `SUPABASE_SERVICE_ROLE_KEY` | `[REDACTED]` | Rotate this exposed credential in the Supabase Dashboard |

### Production (.env.production.example) ⚠️ Template Only
- Production values need to be configured in Vercel Dashboard
- `NEXT_PUBLIC_API_URL` points to placeholder `https://your-express-backend.vercel.app`
- `SUPABASE_SERVICE_ROLE_KEY` commented out (correct - should only be in Vercel server env)

### Security Assessment ✅
- No service role key in `NEXT_PUBLIC_*` variables
- Service role key only in server `.env` and `SUPABASE_SERVICE_ROLE_KEY` (non-prefixed)
- No secrets committed to git (`.env.local` and `server/.env` in `.gitignore`)

---

## 3. Supabase Connectivity Tests

### Auth Service ✅ PASS
```javascript
// Test: client.auth.getSession()
const { createClient } = require('@supabase/supabase-js');
const client = createClient(url, anonKey);
const { data, error } = await client.auth.getSession();
// Result: { data: { session: null }, error: null } - PASS
```

### PostgreSQL Database ❌ FAIL
```javascript
// Test: client.from('profiles').select('*').limit(1)
// Error: "Could not find the table 'public.profiles' in the schema cache"

// All tables missing:
// - profiles, couples, couple_invites, rooms, room_participants
// - sessions, photos, albums, album_photos, photo_favorites, captures
```
**Root Cause:** Migration `20261206000000_initial_mvp.sql` has not been applied.

### Storage ✅ PASS
```javascript
// Buckets created during audit:
// - avatars (private)
// - photos (private)

// Upload test: PASS
// Signed URL generation: PASS
// Private bucket enforcement: Verified
```

### Realtime ✅ PASS
```javascript
// Channel subscription test:
const channel = client.channel('test-channel');
channel.subscribe((status) => { /* ... */ });
// Result: SUBSCRIBED → CLOSED - PASS
```

---

## 4. Authentication Verification

### Supabase Auth Configuration
- **Email/Password:** Enabled
- **Email Confirmation:** Default (likely enabled - needs verification)
- **Rate Limiting:** Active (hit during testing)
- **Redirect URLs:** Not configured (needs production URLs)

### Auth Flow Test Results
| Step | Test | Result |
|------|------|--------|
| Sign Up | `auth.signUp({ email, password, data: { display_name } })` | ⚠️ Rate limited |
| Sign In | `auth.signInWithPassword({ email, password })` | Not tested (no users) |
| Get Session | `auth.getSession()` | ✅ PASS |
| Get User | `auth.getUser(access_token)` | Not tested |
| Token Refresh | Auto via `@supabase/ssr` | Not tested |
| Sign Out | `auth.signOut()` | Not tested |

### Express Auth Middleware ✅ PASS
```javascript
// Test with invalid token:
fetch('/api/v1/auth/session', { headers: { Authorization: 'Bearer invalid' }})
// Result: 401 { error: { code: 'INVALID_TOKEN' }} - PASS

// CORS preflight:
OPTIONS /api/v1/rooms
// Result: 204 with correct CORS headers - PASS
```

---

## 5. Database Schema Audit

### Migration Files Present
1. `supabase/migrations/20261206000000_initial_mvp.sql` - Full MVP schema
2. `supabase/migrations/20261211000001_create_profile_on_signup.sql` - Profile trigger

### Tables Defined in Migration (NOT YET CREATED)
| Table | RLS | Key Policies |
|-------|-----|--------------|
| `profiles` | ✅ | Own profile CRUD |
| `couples` | ✅ | Partner access only |
| `couple_invites` | ✅ | Partner management |
| `rooms` | ✅ | Creator/participant/couple access |
| `room_participants` | ✅ | Self/room/couple access |
| `sessions` | ❌ | (No policies in migration) |
| `photos` | ✅ | Couple member access |
| `albums` | ✅ | Couple member access |
| `album_photos` | ✅ | Couple member access |
| `photo_favorites` | ✅ | Own favorites only |
| `captures` | ✅ | Room participant access |

### Critical Issue: Profile Creation Trigger
The migration `20261211000001_create_profile_on_signup.sql` creates:
- `handle_new_user()` - Inserts profile on `auth.users` insert
- `handle_user_metadata_update()` - Updates profile on metadata change

**This trigger is essential** - without it, `authenticate` middleware fails with `PROFILE_NOT_FOUND`.

---

## 6. Row Level Security (RLS) Audit

### Current State: NOT APPLICABLE
Tables don't exist yet. Policies are defined in migration but not active.

### Policy Design Review (from migration)
| Table | Policy Design | Assessment |
|-------|---------------|------------|
| `profiles` | `auth.uid() = id` | ✅ Correct |
| `couples` | `auth.uid() IN (partner_one_id, partner_two_id)` | ✅ Correct |
| `rooms` | Creator OR participant OR couple member | ✅ Correct |
| `room_participants` | Room access via rooms policies | ⚠️ Complex - needs review |
| `photos` | `couple_id IS NULL` OR couple member | ✅ Correct for guest/registered |
| `albums` | Couple member only | ✅ Correct |

### Room Participants Policy Concern
The `room_participants_select_room` policy references `rp.user_id` but `rp` is not defined in the subquery scope. This may cause policy evaluation errors.

```sql
-- Current (potentially broken):
create policy "room_participants_select_room" on public.room_participants
  for select using (
    exists (
      select 1 from public.rooms r
      where r.id = room_participants.room_id
        and (r.created_by_user_id = auth.uid() ...)
    )
  );
```

---

## 7. Storage Configuration

### Buckets Created During Audit
| Bucket | Public | Purpose |
|--------|--------|---------|
| `avatars` | false | User profile images |
| `photos` | false | Couple booth photos |

### Storage Policies: NOT CONFIGURED
Default: Private buckets - only service role can access.
**Required:** Policies for:
- Authenticated users upload to own avatar path
- Couple members upload/read couple photos
- Signed URL generation for private access

---

## 8. Realtime Verification

### Channel Subscription ✅ PASS
- Basic subscription works
- Presence not tested (requires database tables)
- Broadcast not tested (requires database tables)

### Configuration
- Realtime enabled on Supabase project
- No publication configured yet (needs `supabase_realtime` publication for tables)

---

## 9. Express.js & Frontend Integration

### Express Server Status ✅ RUNNING
- Port: 4000
- Health: `/health` and `/api/v1/health` both return 200
- CORS: Configured for `FRONTEND_URL` (http://localhost:3000)
- Routes registered:
  - `/api/v1/auth` (session, sign-out)
  - `/api/v1/profile` (get, update, avatar)
  - `/api/v1/rooms` (CRUD, join, leave, participants)
  - `/api/v1/invites` (validate, join)
  - `/api/v1/photos` (CRUD, favorites)
  - `/api/v1/albums` (CRUD, photo management)
  - `/api/v1/couples` (CRUD, invites)

### Frontend API Client ✅ CONFIGURED
- Base URL: `NEXT_PUBLIC_API_URL` (http://localhost:4000/api/v1)
- Auth: Attaches `Authorization: Bearer <access_token>` from Supabase session
- Error handling: `ApiError` class with status, code, message

### Integration Gap
- Frontend calls `/api/v1/auth/session` to get user+couple after Supabase auth
- Express middleware validates token via `admin.auth.getUser(token)`
- **Dependency:** Requires `profiles` table to exist

---

## 10. Vercel Production Configuration

### Required Vercel Environment Variables (Frontend)
| Variable | Required | Notes |
|----------|----------|-------|
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical production domain |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Same Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Same Supabase project |
| `NEXT_PUBLIC_API_URL` | Yes | Deployed Express backend URL |

### Required Vercel Environment Variables (Backend)
| Variable | Required | Notes |
|----------|----------|-------|
| `SUPABASE_URL` | Yes | Same Supabase project |
| `SUPABASE_ANON_KEY` | Yes | Same Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | `[REDACTED]` | Rotate this exposed credential in the Supabase Dashboard |
| `FRONTEND_URL` | Yes | Production frontend domain |
| `APP_BASE_URL` | Yes | Production frontend domain |
| `PORT` | No | Vercel sets automatically |

### Supabase Auth Dashboard Configuration Required
1. **Site URL:** `https://your-production-domain.vercel.app`
2. **Redirect URLs:**
   - `https://your-production-domain.vercel.app/auth/callback`
   - `https://your-production-domain.vercel.app/**` (for OAuth if added)
3. **Email Templates:** Configure confirmation/reset emails

---

## 11. Security Audit

### Credential Exposure ✅ NONE FOUND
- Service role key only in server `.env` and `SUPABASE_SERVICE_ROLE_KEY`
- No secrets in frontend bundles
- `.env.local` and `server/.env` in `.gitignore`

### RLS Status ⚠️ PENDING
- Not active (tables don't exist)
- Policies defined but need review (room_participants)

### Storage Security ✅ PRIVATE BUCKETS
- Both buckets created as private
- Signed URLs required for access

### API Security
| Check | Status |
|-------|--------|
| Helmet middleware | ✅ Enabled |
| CORS restricted to FRONTEND_URL | ✅ Configured |
| Rate limiting | ✅ `express-rate-limit` installed |
| Auth validation on all protected routes | ✅ Middleware applied |
| No user ID trusted from request body | ✅ Uses `req.user` from middleware |

---

## 12. Identified Issues & Fixes

### Critical (Blocking)
| Issue | Root Cause | Fix Required |
|-------|------------|--------------|
| Database tables don't exist | Migrations not applied | Apply `20261206000000_initial_mvp.sql` via Supabase CLI or Dashboard |
| Profile trigger not created | Migration `20261211000001` not applied | Apply profile trigger migration |
| Storage policies missing | Buckets created but no policies | Create policies for avatars/photos buckets |
| Supabase Auth redirect URLs not configured | Dashboard not updated | Set Site URL and Redirect URLs in Supabase Auth settings |

### High Priority
| Issue | Root Cause | Fix Required |
|-------|------------|--------------|
| `room_participants_select_room` policy may be broken | Undefined alias `rp` in subquery | Fix policy SQL |
| No Realtime publication configured | Tables don't exist | Create publication after tables exist |
| Production `NEXT_PUBLIC_API_URL` points to placeholder | `.env.production.example` not updated | Update with actual backend URL |

### Medium Priority
| Issue | Root Cause | Fix Required |
|-------|------------|--------------|
| Email rate limiting hit during testing | Default Supabase limits | Configure higher limits or use test emails |
| No health check for database connectivity | Only Express health exists | Add DB connectivity check to `/health` |
| No automated migration deployment | Manual process | Document migration deployment process |

---

## 13. Test Results Summary

| Test Category | Passed | Failed | Not Tested |
|---------------|--------|--------|------------|
| Supabase Auth Connectivity | 1 | 0 | 4 |
| Database Queries | 0 | 7 (tables missing) | 0 |
| Storage Operations | 4 | 0 | 0 |
| Realtime Connection | 1 | 0 | 2 |
| Express API Health | 2 | 0 | 0 |
| Express Auth Middleware | 2 | 0 | 0 |
| CORS Configuration | 1 | 0 | 0 |
| Frontend Loading | 1 | 0 | 0 |

---

## 14. Next Steps (Priority Order)

### 1. Apply Database Migrations (CRITICAL)
```bash
# Option A: Supabase CLI (requires login)
supabase db push --project-ref bwgjszokpchuahzaeaom

# Option B: Supabase Dashboard SQL Editor
# Copy contents of supabase/migrations/20261206000000_initial_mvp.sql
# Paste and run in SQL Editor
# Then run supabase/migrations/20261211000001_create_profile_on_signup.sql
```

### 2. Configure Storage Policies (CRITICAL)
```sql
-- Avatars bucket: users can upload to their own folder
CREATE POLICY "avatars_upload_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "avatars_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Photos bucket: couple members can access
CREATE POLICY "photos_insert_couple" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'photos'
    AND EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.partner_one_id = auth.uid() OR c.partner_two_id = auth.uid())
    )
  );

CREATE POLICY "photos_select_couple" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'photos'
    AND EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.partner_one_id = auth.uid() OR c.partner_two_id = auth.uid())
    )
  );
```

### 3. Configure Supabase Auth Dashboard (CRITICAL)
- Site URL: `https://your-domain.vercel.app`
- Redirect URLs: Add production domain callbacks

### 4. Deploy to Vercel (CRITICAL)
- Frontend: Connect repo, add environment variables
- Backend: Deploy Express server (Vercel Functions or separate hosting)
- Update `NEXT_PUBLIC_API_URL` to deployed backend URL

### 5. Fix Room Participants Policy (HIGH)
```sql
-- Fix the undefined 'rp' alias
CREATE POLICY "room_participants_select_room" ON public.room_participants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.rooms r
      WHERE r.id = room_participants.room_id
        AND (
          r.created_by_user_id = auth.uid()
          OR room_participants.user_id = auth.uid()
          OR (
            r.couple_id IS NOT NULL
            AND EXISTS (
              SELECT 1 FROM public.couples c
              WHERE c.id = r.couple_id
                AND (auth.uid() = c.partner_one_id OR auth.uid() = c.partner_two_id)
            )
          )
        )
    )
  );
```

### 6. Enable Realtime Publication (HIGH)
```sql
-- After tables created
ALTER PUBLICATION supabase_realtime ADD TABLE rooms, room_participants, captures;
```

---

## 15. Documentation Updates Needed

| Document | Status | Action |
|----------|--------|--------|
| `docs/SUPABASE_SETUP.md` | Missing | Create from this audit |
| `docs/DATABASE_SCHEMA.md` | Exists | Verify matches applied schema |
| `docs/SECURITY_AUDIT.md` | Missing | Create from this audit |
| `docs/DEPLOYMENT.md` | Exists | Update with production URLs |
| `README.md` | Exists | Add setup instructions |

---

## Appendix: Connectivity Test Commands

```bash
# Test Supabase Auth
node -e "
const { createClient } = require('@supabase/supabase-js');
const c = createClient('https://bwgjszokpchuahzaeaom.supabase.co', 'sb_publishable_zvssu3SqyaycFSTfRpcavg_ZpT0hyXn');
c.auth.getSession().then(({data,error}) => console.log('Auth:', error ? 'FAIL' : 'PASS'));
"

# Test Express Health
curl http://localhost:4000/health
curl http://localhost:4000/api/v1/health

# Test Frontend
curl http://localhost:3000 | grep -q "Together Booth" && echo "PASS" || echo "FAIL"

# Test CORS
curl -X OPTIONS http://localhost:4000/api/v1/rooms \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type,Authorization" -v

# Test Auth Middleware
curl -H "Authorization: Bearer invalid" http://localhost:4000/api/v1/auth/session
```

---

*End of Audit Report*
