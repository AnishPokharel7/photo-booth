# Authentication & Authorization

## Overview

Together Booth uses **Supabase Auth** for all authentication. The Express.js backend verifies Supabase access tokens on protected routes.

## Supabase Auth Responsibilities

- User registration (email/password)
- User sign-in/sign-out
- Session management
- Token refresh
- Password reset
- Email verification (optional)

## Token Handling

### Frontend Token Management
```typescript
// The frontend uses Supabase's built-in session management
const { data: { session } } = await supabase.auth.getSession();
// Access token: session?.access_token
```

### Passing Tokens to Express

```typescript
// Frontend API client automatically attaches token
const response = await fetch('/api/v1/profile', {
  headers: {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json'
  });
}
```

### Token Verification (Express)

```typescript
// middleware/authenticate.ts
const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
if (error || !user) throw new AppError('INVALID_TOKEN', 'Invalid token', 401);
```

## Session Management

### Session Lifecycle
1. User signs in → Supabase creates session
2. Access token (JWT) + Refresh token stored in secure cookies
3. Frontend reads session via `supabase.auth.getSession()`
4. Tokens auto-refreshed by Supabase client
5. Express validates token on each request

### Session Persistence
- Access token: 1 hour (Supabase default)
- Refresh token: 30 days (configurable in Supabase)
- Session cookie: 30 days (`sb_session` cookie)

### Browser Refresh Handling
```typescript
// AuthProvider listens for auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
    refreshSession(); // Refetch user/couple data
  } else if (event === 'SIGNED_OUT') {
    clearAuthState();
  }
});
```

## Express Token Verification

### Middleware: `authenticate.ts`

```typescript
export async function authenticate(req, res, next) {
  const token = req.headers.authorization?.slice(7); // Remove "Bearer "
  
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  
  if (!user) throw new AppError('INVALID_TOKEN', 'Invalid token', 401);
  
  // Fetch profile & couple
  const { data: profile } = await admin.from('profiles').select().eq('id', user.id).single();
  const { data: couple } = await admin.from('couples').select().or(`partner_one_id.eq.${user.id},partner_two_id.eq.${user.id}`).maybeSingle();
  
  req.user = profile;
  req.couple = couple;
  next();
}
```

## Protected Routes

All routes under `/api/v1/*` (except `/health`) require authentication:

```typescript
// Routes that require authentication
router.use(authenticate); // Applied to all /api/v1/* routes

// Public endpoints (no auth required)
router.get('/health', ...);
router.get('/invites/:token', ...);      // Validate invitation
router.post('/invites/:token/join', ...); // Guest join
```

## Guest Access

Guest users can join rooms without accounts:

```typescript
// Guest join - no Supabase user required
// Uses guest_session_id instead of user_id
const participant = {
  user_id: null,
  guest_session_id: randomBytes(16).toString('base64url'),
  display_name: displayName,
  // ...
};
```

Guest tokens are passed via URL: `/invite/:token`

## Authorization Rules

| Resource | Access Rule |
|----------|-------------|
| Profile | Own profile only |
| Couple | Partner one or two only |
| Room | Creator or participant only |
| Room participants | Room participants only |
| Photos | Couple members only |
| Albums | Couple members only |
| Photo favorites | Own favorites only |

## Row Level Security (Supabase)

All tables have RLS enabled. Key policies:

```sql
-- Profiles: users can only see/update their own
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Couples: only partners can access
CREATE POLICY "couples_select_partner" ON couples
  FOR SELECT USING (auth.uid() = partner_one_id OR auth.uid() = partner_two_id);

-- Photos: only couple members
CREATE POLICY "photos_select_authorized" ON photos
  FOR SELECT USING (
    couple_id IS NULL OR EXISTS (
      SELECT 1 FROM couples c
      WHERE c.id = photos.couple_id
        AND (auth.uid() = c.partner_one_id OR auth.uid() = c.partner_two_id)
    )
```

## Guest Room Access

Guest users access via invitation token:
```
GET /invite/:token → Validates token
POST /invite/:token/join → Creates guest participant
```

Token validation checks:
1. Token hash matches room
2. Not expired
3. Room not full (< 2 participants)
4. Room status = 'waiting' or 'active'

## Token Security

### Access Token (JWT)
- Issued by Supabase Auth
- 1 hour expiry
- Contains user ID, email, role
- Verified by Express using `supabaseAdmin.auth.getUser()`

### Refresh Token
- Stored in secure, httpOnly cookie
- 30-day expiry
- Auto-refreshed by Supabase client

### Security Headers
```typescript
// Helmet config in Express
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false, // Configure as needed
}));
```

## CORS Configuration

```typescript
app.use(cors({
  origin: env.frontendUrl,  // Exact origin, no wildcards
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

## Token Storage (Frontend)

```typescript
// Supabase handles token storage automatically
// Uses localStorage for access token
// HttpOnly cookie for refresh token (via Supabase SSR)
```

## Logout Flow

```typescript
// Frontend
const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  // State cleared by onAuthStateChange listener
};

// Backend
app.post('/api/v1/auth/sign-out', async (req, res) => {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  
  res.clearCookie('sb_session', { path: '/' });
  res.json({ success: true });
});
```

## Security Best Practices

1. **Never expose service role key** - Server only
2. **Verify every request** - Middleware on all protected routes
3. **Use RLS** - Database-level authorization
4. **Validate ownership** - Check user owns resource before mutate
5. **Rate limit auth endpoints** - Prevent brute force
6. **Secure cookies** - HttpOnly, Secure, SameSite=lax
7. **HTTPS only in production** - Secure cookies require HTTPS
8. **Rotate secrets** - Regularly rotate Supabase keys

## Token Flow Diagram

```
┌─────────┐     Sign In      ┌──────────────┐     JWT       ┌────────────┐
│ Browser │ ───────────────▶ │ Supabase Auth │ ───────────▶ │  Express   │
└─────────┘                  └──────────────┘              │   Backend  │
       ▲                           │                         └────────────┘
       │                    Refresh Token                   │
       │                           │                         │
       │                    ┌──────▼──────┐                 │
       │                    │  Supabase   │                 │
       │                    │   Storage   │                 │
       │                    └─────────────┘                 │
       │                           │                         │
       └───────────────────────────┴────────────────────────┘
                    Auth State Changes
```

## Testing Authentication

```bash
# Get token from Supabase Dashboard or login flow
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Test protected endpoint
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/v1/profile

# Expected: 200 with profile data
# Without token: 401 Unauthorized
```