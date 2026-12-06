# Deployment Guide

## Overview

Together Booth consists of two deployable components:
1. **Frontend**: Next.js application deployed on Vercel
2. **Backend**: Express.js API deployed separately (Vercel, Railway, Fly.io, etc.)

## Prerequisites

- Supabase project with database and storage configured
- Vercel account (or alternative hosting)
- GitHub repository connected to Vercel

## Frontend Deployment (Vercel)

### 1. Connect Repository
1. Go to Vercel Dashboard
2. Click "Add New Project"
3. Import your GitHub repository
4. Select the `photobooth` folder as root directory

### 2. Configure Environment Variables
In Vercel Dashboard → Project → Settings → Environment Variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_APP_URL` | `https://photo-booth-eight-omega.vercel.app` | Production |
| `NEXT_PUBLIC_API_URL` | `https://your-backend.vercel.app` | Production |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` | All |

### 3. Deploy
Click "Deploy" - Vercel will automatically build and deploy.

## Backend Deployment

### Option A: Vercel (Serverless Functions)

1. Create a separate Vercel project for the backend
2. Root directory: `server`
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Install Command: `npm install`
6. Development Command: `npm run dev`

Environment Variables:
```
PORT=4000
NODE_ENV=production
FRONTEND_URL=https://photo-booth-eight-omega.vercel.app
APP_BASE_URL=https://your-api.vercel.app
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Option B: Railway (Recommended for WebSocket/Realtime)

1. Connect GitHub repo to Railway
2. Set root directory to `server`
4. Add environment variables (same as above)
5. Deploy

### Option C: Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Launch app
fly launch --name together-booth-api --region iad

# Set secrets
fly secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... FRONTEND_URL=https://photo-booth-eight-omega.vercel.app APP_BASE_URL=https://your-app.fly.dev

# Deploy
fly deploy
```

### Option D: Docker (Any VPS)

```dockerfile
# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

```bash
docker build -t together-booth-api .
docker run -d -p 4000:4000 --env-file .env together-booth-api
```

## Supabase Configuration

### Database
1. Run migration: `supabase/migrations/20261206000000_initial_mvp.sql`
2. Enable Row Level Security on all tables
3. Verify RLS policies are active

### Authentication
1. Enable Email/Password provider in Supabase Auth
2. Configure redirect URLs:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://photo-booth-eight-omega.vercel.app/auth/callback`
3. Disable email confirmations for development (optional)

### Storage
Create private buckets:
- `photos` - for photobooth photos
- `avatars` - for user avatars

Set bucket policies:
```sql
-- Photos bucket - private, couple-scoped
CREATE POLICY "Users can access couple photos" ON storage.objects
FOR ALL USING (
  bucket_id = 'photos' AND
  (storage.foldername(name))[1] = 'couples' AND
  (storage.foldername(name))[2] IN (
    SELECT id::text FROM couples 
    WHERE partner_one_id = auth.uid() OR partner_two_id = auth.uid()
  )
);

-- Avatars bucket - user-scoped
CREATE POLICY "Users can manage own avatar" ON storage.objects
FOR ALL USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = 'avatars' AND
  (storage.foldername(name))[2] = auth.uid()::text
);
```

### Realtime
Enable Realtime for tables:
```sql
-- Enable realtime for rooms and participants
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE room_participants;
```

## Local Development

### Prerequisites
- Node.js 20+
- pnpm or npm
- Supabase CLI (optional)

### Setup
```bash
# Frontend
cd photobooth
npm install
cp .env.example .env.local
# Edit .env.local with your values
npm run dev

# Backend (separate terminal)
cd server
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
```

### Supabase Local Development
```bash
# Install Supabase CLI
npm install -g supabase

# Start local Supabase
supabase start

# Apply migrations
supabase db reset

# Get local credentials
supabase status
```

## Environment Variables Reference

### Frontend (.env.local)
| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_APP_URL` | Frontend base URL | Yes |
| `NEXT_PUBLIC_API_URL` | Express API base URL | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Yes |

### Backend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | Yes (default: 4000) |
| `NODE_ENV` | Environment | Yes |
| `FRONTEND_URL` | Frontend origin for CORS | Yes |
| `APP_BASE_URL` | Backend base URL | Yes |
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_ANON_KEY` | Supabase anon key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |

## Production Checklist

- [ ] All environment variables configured
- [ ] Supabase RLS policies tested
- [ ] Storage buckets private with correct policies
- [ ] CORS configured for production domain
- [ ] HTTPS enforced (Vercel handles automatically)
- [ ] Service role key only in backend
- [ ] No secrets in frontend bundle
- [ ] Health endpoint responding
- [ ] WebRTC working in production
- [ ] File uploads working
- [ ] Realtime subscriptions working

## Troubleshooting

### Common Issues

**CORS Errors**
- Verify `FRONTEND_URL` matches exactly (including protocol)
- Check `Access-Control-Allow-Origin` header

**WebRTC Not Connecting**
- Ensure TURN server configured
- Check firewall allows UDP ports
- Verify STUN/TURN credentials

**Supabase Auth Not Working**
- Check redirect URLs in Supabase dashboard
- Verify cookies are being set (SameSite, Secure flags)
- Check browser console for errors

**Database Connection Issues**
- Verify Supabase URL and keys
- Check IP allowlist in Supabase
- Verify RLS policies

### Logs

**Vercel**: Functions → View Function Logs
**Railway**: Deployments → View Logs
**Fly.io**: `fly logs`
**Local**: Terminal output

## Monitoring

- Vercel Analytics for frontend
- Railway/Fly.io metrics for backend
- Supabase Dashboard for database/storage
- Sentry (optional) for error tracking

## Rollback

```bash
# Vercel
vercel rollback [deployment-url]

# Railway
railway rollback [deployment-id]

# Fly.io
fly releases rollback [version]
```