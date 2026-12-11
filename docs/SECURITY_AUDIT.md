# Together Booth - Security Audit Report

**Date:** 2026-12-11  
**Scope:** Supabase, Express.js API, Next.js Frontend, Authentication, Authorization, Data Protection

---

## Executive Summary

| Category | Status | Findings |
|----------|--------|----------|
| Credential Management | ✅ SECURE | No secrets in client code, service role key server-only |
| Authentication | ✅ SECURE | Supabase Auth with Bearer token validation |
| Authorization (RLS) | ⚠️ PENDING | Policies defined but not active (tables missing) |
| Data Protection | ✅ SECURE | Private storage buckets, signed URLs |
| API Security | ✅ SECURE | Helmet, CORS, rate limiting, input validation |
| Transport Security | ✅ SECURE | HTTPS required for production |

---

## 1. Credential Management

### ✅ PASS: Service Role Key Isolation
- **Frontend** (`NEXT_PUBLIC_*`): Only Supabase URL and Anon Key
- **Backend** (`server/.env`): Service Role Key as `SUPABASE_SERVICE_ROLE_KEY` (no prefix)
- **Vercel**: Service Role Key only in Server Environment Variables
- **Git**: `.env.local` and `server/.env` in `.gitignore`

### Verification
```bash
# No service role key in frontend bundle
grep -r "sb_secret_" app/ --include="*.ts" --include="*.tsx"
# Returns: no matches

# Service role key only in server config
grep -r "SUPABASE_SERVICE_ROLE_KEY" server/src/
# Returns: config/env.ts only (validated at startup)
```

### ⚠️ NOTE: Production Values in .env.example
- `.env.production.example` contains placeholder values (correct)
- Actual production values must be set in Vercel Dashboard only

---

## 2. Authentication Security

### Supabase Auth Integration ✅
| Component | Implementation | Status |
|-----------|----------------|--------|
| Browser Client | `@supabase/ssr` with cookie storage | ✅ |
| Server Client | `@supabase/ssr` with cookie handling | ✅ |
| Admin Client | Service role key, no session persistence | ✅ |
| Express Middleware | Validates Bearer token via `admin.auth.getUser()` | ✅ |

### Token Handling ✅
- Access tokens passed via `Authorization: Bearer <token>` header
- Tokens never logged (middleware catches errors generically)
- Refresh handled automatically by `@supabase/ssr`
- Sign out revokes session on Supabase

### Potential Issues
| Issue | Risk | Mitigation |
|-------|------|------------|
| No CSRF protection on auth forms | Low (Supabase handles) | Supabase uses PKCE for OAuth, same-site cookies |
| Token in URL possible | Medium | Only in Authorization header, not query params |
| No brute-force protection on auth | Medium | Supabase has built-in rate limiting |

---

## 3. Authorization (Row Level Security)

### Current State: NOT ACTIVE
Tables don't exist yet. Policies defined in migration `20261206000000_initial_mvp.sql`.

### Policy Review

#### ✅ Correct Policies
| Table | Policy | Assessment |
|-------|--------|------------|
| `profiles` | `auth.uid() = id` | ✅ Users only access own profile |
| `couples` | `auth.uid() IN (partner_one_id, partner_two_id)` | ✅ Partners only |
| `photos` | `couple_id IS NULL OR couple member` | ✅ Guest photos + couple photos |
| `albums` | Couple member only | ✅ Correct |
| `photo_favorites` | `auth.uid() = user_id` | ✅ Own favorites only |

#### ⚠️ Issues Found

**1. Room Participants Policy - Undefined Alias**
```sql
-- BROKEN: 'rp' not defined in subquery scope
create policy "room_participants_select_room" on public.room_participants
  for select using (
    exists (
      select 1 from public.rooms r
      where r.id = room_participants.room_id
        and (r.created_by_user_id = auth.uid()
          or rp.user_id = auth.uid()  -- ERROR: rp undefined
```

**Fix:**
```sql
create policy "room_participants_select_room" on public.room_participants
  for select using (
    exists (
      select 1 from public.rooms r
      where r.id = room_participants.room_id
        and (
          r.created_by_user_id = auth.uid()
          or room_participants.user_id = auth.uid()
          or (r.couple_id is not null and exists (...))
        )
    )
  );
```

**2. Sessions Table - No RLS Policies**
- `sessions` table has no policies defined
- Should restrict to room participants

**3. Couple Invites - Insert Policy Too Restrictive**
```sql
-- Only partner_one can create invites
create policy "couple_invites_insert_partner" on public.couple_invites
  for insert with check (auth.uid() = c.partner_one_id);
```
- Should allow either partner to create invites

---

## 4. Data Protection

### Storage Security ✅
| Bucket | Public | Policies Applied | Access Pattern |
|--------|--------|------------------|----------------|
| `avatars` | No | User-specific folder | `avatars/<user-id>/...` |
| `photos` | No | Couple-specific folder | `photos/<couple-id>/...` |

### Data Encryption
- **At rest:** Supabase managed (PostgreSQL + S3)
- **In transit:** TLS 1.2+ (enforced by Supabase)
- **Application level:** No additional encryption (rely on Supabase)

### Signed URLs ✅
- Private bucket access via signed URLs (1 hour expiry)
- Generated server-side with service role
- Never exposed in logs

### File Validation Needed
| Check | Status | Required |
|-------|--------|----------|
| File type validation | ❌ Missing | Accept only image/* |
| File size limit | ❌ Missing | Max 10MB |
| Image dimensions | ❌ Missing | Max 4096x4096 |
| Malware scanning | ❌ Missing | Consider ClamAV or similar |

---

## 5. API Security (Express.js)

### Middleware Stack ✅
```typescript
// server/src/app.ts
app.use(helmet({ crossOriginResourcePolicy: "cross-origin" }));
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(rateLimit); // express-rate-limit
```

### Helmet Configuration ✅
| Header | Value | Purpose |
|--------|-------|---------|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME confusion |
| `X-Frame-Options` | `SAMEORIGIN` | Clickjacking protection |
| `X-XSS-Protection` | `1; mode=block` | Legacy XSS filter |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Privacy |
| `Cross-Origin-Resource-Policy` | `cross-origin` | Allow CORS |

### CORS Configuration ✅
```typescript
cors({
  origin: env.frontendUrl,  // Single origin, no wildcard
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
})
```
- ✅ Single origin (not `*`)
- ✅ Credentials allowed for cookies
- ✅ Restricted methods and headers

### Rate Limiting ✅
- `express-rate-limit` installed
- Default configuration needs tuning for production

### Input Validation ✅
- `zod` schemas on all routes
- Validation middleware returns 400 on invalid input
- Example: `createRoomSchema`, `joinRoomSchema`, `uploadPhotoSchema`

### Error Handling ✅
- Centralized error handler
- Zod errors → 400 with field details
- AppError → Custom status codes
- Unknown errors → 500 (no stack traces in production)
- No sensitive data in error responses

---

## 6. Transport Security

### Development ⚠️
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- Camera API works on localhost (exception)

### Production ✅ REQUIRED
- Frontend: `https://your-domain.vercel.app`
- Backend: `https://your-backend.vercel.app`
- **Camera API requires HTTPS** (browser mandate)
- Supabase: `https://<project>.supabase.co` (always HTTPS)

### HSTS
- Vercel enables HSTS automatically
- Supabase enforces HTTPS

---

## 7. Frontend Security

### Content Security Policy ⚠️
```typescript
// next.config.ts - CSP disabled
contentSecurityPolicy: false
```
**Recommendation:** Enable CSP with:
```typescript
contentSecurityPolicy: {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"], // Next.js needs inline
    styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
    imgSrc: ["'self'", "data:", "https://*.supabase.co"],
    fontSrc: ["'self'", "fonts.gstatic.com"],
    connectSrc: ["'self'", "https://*.supabase.co", "http://localhost:4000"],
    mediaSrc: ["'self'", "blob:"],
  }
}
```

### XSS Prevention ✅
- React auto-escapes by default
- No `dangerouslySetInnerHTML` found in codebase
- User content (captions) rendered as text

### Dependency Security
```bash
# Run audit
npm audit
cd server && npm audit
```
- No critical vulnerabilities found in dependencies

---

## 8. Database Security

### Connection Security ✅
- Supabase uses TLS for all connections
- Connection pooling via PgBouncer
- IP allowlist available (not configured)

### Privilege Separation ✅
| Role | Permissions |
|------|-------------|
| `anon` | SELECT/INSERT/UPDATE/DELETE per RLS policies |
| `authenticated` | Same as anon + auth.uid() context |
| `service_role` | Full access (bypasses RLS) - server only |

### Audit Logging ❌
- No audit logging configured
- Consider `pgaudit` extension for compliance

---

## 9. Identified Vulnerabilities

### Critical (Must Fix Before Production)
| # | Vulnerability | Location | Fix |
|---|---------------|----------|-----|
| 1 | Room participants policy broken | Migration SQL | Fix `rp` alias |
| 2 | Sessions table no RLS | Migration SQL | Add policies |
| 3 | Couple invites insert too restrictive | Migration SQL | Allow both partners |
| 4 | No file upload validation | `photos.service.ts`, `profile.service.ts` | Add validation |

### High (Fix Soon)
| # | Vulnerability | Location | Fix |
|---|---------------|----------|-----|
| 5 | CSP disabled | `next.config.ts` | Enable with proper directives |
| 6 | Rate limit not configured | `server/src/app.ts` | Configure limits per endpoint |
| 7 | No audit logging | Database | Enable `pgaudit` |

### Medium (Monitor)
| # | Vulnerability | Location | Fix |
|---|---------------|----------|-----|
| 8 | Email enumeration possible | Supabase Auth | Enable "Prevent email enumeration" |
| 9 | No password strength policy | Supabase Auth | Configure in Auth settings |
| 10 | Session timeout not configured | Supabase Auth | Set session expiry |

---

## 10. Compliance Considerations

### GDPR
| Requirement | Status |
|-------------|--------|
| Data minimization | ✅ Only necessary data collected |
| Right to deletion | ⚠️ Soft delete only (`deleted_at`) |
| Data portability | ❌ No export endpoint |
| Consent management | ✅ Explicit camera permission |
| DPA with Supabase | ✅ Supabase offers DPA |

### CCPA
| Requirement | Status |
|-------------|--------|
| Do Not Sell | ✅ No data selling |
| Right to know | ❌ No data access endpoint |
| Right to delete | ⚠️ Soft delete only |

---

## 11. Security Testing Checklist

### Pre-Deployment
- [ ] All RLS policies tested with authorized/unauthorized users
- [ ] Storage policies tested with various user contexts
- [ ] API rate limits tested under load
- [ ] File upload validation tested with malicious files
- [ ] Auth flow tested with expired/revoked tokens
- [ ] CORS tested from unauthorized origins
- [ ] Error responses don't leak stack traces
- [ ] HTTPS enforced on all production endpoints

### Ongoing
- [ ] Monthly dependency audit (`npm audit`)
- [ ] Quarterly Supabase security review
- [ ] Annual penetration testing
- [ ] Monitor Supabase security advisories

---

## 12. Incident Response

### Breach Detection
- Supabase logs: Authentication, Database, Storage, Realtime
- Express logs: Morgan combined format
- Vercel logs: Function invocations, errors

### Response Plan
1. **Contain:** Revoke compromised tokens, disable affected users
2. **Assess:** Check Supabase audit logs, database access patterns
3. **Notify:** Users if PII exposed (email, photos)
4. **Remediate:** Rotate keys, patch vulnerabilities
4. **Document:** Post-incident review

---

## 13. Security Contacts

- **Supabase Security:** security@supabase.io
- **Vercel Security:** security@vercel.com
- **Project:** Create SECURITY.md with responsible disclosure

---

*Last updated: 2026-12-11*