# Together Booth

A private online photobooth for couples to take and keep shared photos across distance.

## Development

```bash
# Install dependencies
npm install

# Start frontend development server
npm run dev

# In a separate terminal, start Express backend
cd server && npm run dev
```

Open `http://localhost:3000` for the frontend.
Express API runs on `http://localhost:4000`.

## Project Structure

```
photobooth/
├── app/                    # Next.js frontend (App Router)
│   ├── api/               # Next.js API routes (auth, session)
│   ├── components/        # React components
│   ├── lib/               # Frontend utilities & API client
│   └── ...
├── server/                # Express.js backend API
│   ├── src/
│   │   ├── config/        # Configuration (env, Supabase)
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── types/         # TypeScript types
│   │   ├── app.ts         # Express app setup
│   │   └── server.ts      # Server entry point
│   └── ...
├── supabase/              # Database migrations & types
│   └── migrations/
└── docs/                  # API documentation
```

## Environment Variables

### Frontend (Next.js)
Copy `.env.example` to `.env.local`:
```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Backend (Express)
Copy `server/.env.example` to `server/.env`:
```bash
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
APP_BASE_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Production (Vercel)
Configure in Vercel Dashboard → Project → Settings → Environment Variables:
- `NEXT_PUBLIC_APP_URL=https://photo-booth-eight-omega.vercel.app`
- `NEXT_PUBLIC_API_URL=https://your-express-backend.vercel.app`
- `NEXT_PUBLIC_SUPABASE_URL=...`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`

## Supabase Setup

1. Create a Supabase project
2. Run the migration: `supabase/migrations/20261206000000_initial_mvp.sql`
3. Enable Email/Password auth in Supabase Auth settings
4. Create storage buckets: `photos`, `avatars` (private)
4. Configure RLS policies (included in migration)

## Running Locally

```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd server && npm run dev
```

## Available Scripts

### Frontend
- `npm run dev` - Start Next.js dev server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - TypeScript type checking

### Backend
- `cd server && npm run dev` - Start Express with hot reload
- `cd server && npm run build` - Compile TypeScript
- `cd server && npm run start` - Run compiled server
- `cd server && npm run lint` - Run ESLint
- `cd server && npm run typecheck` - TypeScript type checking

## API Documentation

See `docs/API.md` for complete API reference.
OpenAPI spec available at `docs/openapi.yaml`.

## Deployment

### Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Add environment variables in Vercel Dashboard
3. Deploy

### Backend (Vercel / Railway / Fly.io)
- **Vercel**: Configure as Node.js serverless function
- **Railway/Fly.io**: Deploy as long-running Node.js process
- Configure CORS for frontend domain
- Set environment variables

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Next.js       │────▶│   Express.js     │────▶│  Supabase   │
│   Frontend      │     │   Backend API    │     │  (Auth/DB)  │
└─────────────────┘     └──────────────────┘     └─────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │  Supabase        │
                       │  (Storage/Realtime)│
                       └──────────────────┘
```

## Features

- 📸 **Photobooth**: Real-time WebRTC camera capture with synchronized countdown
- 💕 **Couples**: Private shared spaces for long-distance couples
- 🖼️ **Memories**: Photo gallery with albums, favorites, captions
- 🔒 **Privacy**: End-to-end encryption via Supabase RLS
- 🌐 **Cross-platform**: Works on desktop, tablet, mobile

## License

MIT