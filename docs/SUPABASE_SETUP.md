# Together Booth - Supabase Setup Guide

This guide walks through setting up Supabase for the Together Booth application from scratch.

---

## Prerequisites

- Supabase account
- Node.js 20+
- Vercel account (for deployment)
- Git repository access

---

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a region close to your users
3. Set a strong database password
4. Wait for project to be ready (~2 minutes)

**Record these values:**
- Project URL: `https://<project-ref>.supabase.co`
- Project ID: `<project-ref>`
- Anon (Publishable) Key: `sb_publishable_...`
- Service Role Key: `sb_secret_...`

---

## 2. Apply Database Migrations

### Option A: Supabase CLI (Recommended)

```bash
# Install CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref <your-project-ref>

# Push migrations
supabase db push
```

### Option B: Supabase Dashboard SQL Editor

1. Go to **SQL Editor** in Supabase Dashboard
2. Create new query
3. Copy contents of `supabase/migrations/20261206000000_initial_mvp.sql`
4. Run the query
5. Repeat for `supabase/migrations/20261211000001_create_profile_on_signup.sql`

### Verify Tables Created

Go to **Table Editor** and verify these tables exist:
- `profiles`
- `couples`
- `couple_invites`
- `rooms`
- `room_participants`
- `sessions`
- `photos`
- `albums`
- `album_photos`
- `photo_favorites`
- `captures`

### Verify RLS Enabled

Check each table has **RLS enabled** (shield icon) and policies listed.

---

## 3. Create Storage Buckets

### Via Dashboard (Storage → Buckets)

1. **Create `avatars` bucket:**
   - Name: `avatars`
   - Public: **No** (private)
   - Click **Create bucket**

2. **Create `photos` bucket:**
   - Name: `photos`
   - Public: **No** (private)
   - Click **Create bucket**

### Apply Storage Policies (SQL Editor)

```sql
-- Avatars: Users can manage their own avatars
CREATE POLICY "avatars_upload_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "avatars_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "avatars_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "avatars_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Photos: Couple members can access couple photos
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

CREATE POLICY "photos_update_couple" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'photos'
    AND EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.partner_one_id = auth.uid() OR c.partner_two_id = auth.uid())
    )
  );

CREATE POLICY "photos_delete_couple" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'photos'
    AND EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id::text = (storage.foldername(name))[1]
        AND (c.partner_one_id = auth.uid() OR c.partner_two_id = auth.uid())
    )
  );
```

---

## 4. Configure Supabase Auth

### Authentication → Settings → General

**Site URL:**
```
https://your-production-domain.vercel.app
```
(Use `http://localhost:3000` for local development)

**Redirect URLs:**
```
https://your-production-domain.vercel.app/auth/callback
http://localhost:3000/auth/callback
```

### Authentication → Settings → Email Templates

Customize these templates:
- **Confirm signup** - Include brand name "Together Booth"
- **Reset password** - Include brand name
- **Magic link** - (if enabled)

### Authentication → Providers

**Email/Password:** Enabled ✅ (default)

**Optional providers** (not required for MVP):
- Google, Apple, etc. - Configure if needed later

---

## 5. Configure Realtime

### Database → Replication

1. Go to **Database** → **Replication**
2. Enable replication for these tables:
   - `rooms`
   - `room_participants`
   - `captures`
3. This creates the `supabase_realtime` publication automatically

Or run in SQL Editor:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE rooms, room_participants, captures;
```

---

## 6. Local Development Environment

### Frontend (.env.local)
```bash
# Copy .env.example to .env.local and fill in:
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=sb_secret_<your-service-role-key>
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Backend (server/.env)
```bash
# Copy server/.env.example to server/.env and fill in:
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
APP_BASE_URL=http://localhost:3000
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=sb_publishable_<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=sb_secret_<your-service-role-key>
```

---

## 7. Run Locally

### Terminal 1: Express Backend
```bash
cd server
npm install
npm run dev
# Server runs on http://localhost:4000
```

### Terminal 2: Next.js Frontend
```bash
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### Verify
1. Open http://localhost:3000 - should show landing page
2. Open http://localhost:4000/health - should return `{"success":true,...}`
3. Try creating a booth at http://localhost:3000/booth/new

---

## 8. Production Deployment (Vercel)

### Frontend Deployment

1. Push to GitHub
2. Import project in Vercel
3. Add Environment Variables in Vercel Dashboard:
   ```
   NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_<key>
   NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
   ```
4. Deploy

### Backend Deployment (Vercel Functions)

Option A: Deploy as separate Vercel project
1. Create new Vercel project from `server/` folder
2. Add Environment Variables:
   ```
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend.vercel.app
   APP_BASE_URL=https://your-frontend.vercel.app
   SUPABASE_URL=https://<project-ref>.supabase.co
   SUPABASE_ANON_KEY=sb_publishable_<key>
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_<key>
   ```
3. Deploy

Option B: Deploy as part of monorepo (configure `vercel.json`)

### Update Supabase Auth for Production

After getting production URLs, update in Supabase Dashboard:
- **Site URL:** `https://your-frontend.vercel.app`
- **Redirect URLs:** Add `https://your-frontend.vercel.app/auth/callback`

---

## 9. Verify Production

### Checklist
- [ ] Frontend loads at production URL
- [ ] Express API health at `https://your-backend.vercel.app/health`
- [ ] Sign up works (test with real email)
- [ ] Sign in works
- [ ] Create booth works
- [ ] Invite link works
- [ ] Join as guest works
- [ ] Camera permissions work (HTTPS required)
- [ ] Photo capture works
- [ ] Save to memories works
- [ ] Gallery displays photos

---

## 10. Troubleshooting

### "Could not find table in schema cache"
- Migrations not applied
- Run `supabase db push` or apply via Dashboard SQL Editor

### "Profile not found" on sign in
- Profile trigger not created
- Apply `20261211000001_create_profile_on_signup.sql`

### CORS errors
- Check `FRONTEND_URL` in server/.env matches frontend origin
- For production, update to production frontend URL

### Camera not working
- Requires HTTPS (localhost works, HTTP doesn't)
- Check browser permissions
- Verify STUN server accessible

### Realtime not working
- Check Replication enabled for tables
- Verify channel subscription in browser DevTools

### Storage upload fails
- Check bucket exists and is private
- Verify storage policies applied
- Check file size limits (default 50MB)

---

## 11. Useful Commands

```bash
# Check migration status
supabase migration list

# Reset local database (dev only)
supabase db reset

# Generate types from database
supabase gen types typescript --project-ref <ref> > app/lib/supabase/types.ts

# View logs
supabase logs --project-ref <ref>

# Backup database
supabase db dump --project-ref <ref> > backup.sql
```

---

## 12. Security Checklist

Before going live:
- [ ] RLS enabled on all user/couple tables
- [ ] Storage buckets are private
- [ ] Storage policies restrict access to owners/couple members
- [ ] Service role key only in server environment (not frontend)
- [ ] No secrets in git history
- [ ] Rate limiting enabled on Express
- [ ] HTTPS enforced in production
- [ ] Supabase Auth email confirmation enabled
- [ ] CORS restricted to production domains only

---

*Last updated: 2026-12-11*