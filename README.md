# Together Booth

A private online photobooth for couples to take and keep shared photos across distance.

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Apply `supabase/migrations/20261206000000_initial_mvp.sql`.

Guest room creation, camera capture, and browser-local memory persistence work without Supabase credentials. Supabase is required for production authentication, persistent couple data, storage, and authorization.
