# Together Booth API Documentation

## Overview

Together Booth API is a RESTful API built with Express.js that provides backend services for the Together Booth application. The API handles authentication, room management, photo capture, memories, albums, and couple management.

## Architecture

- **Frontend**: Next.js 16 (React 19)
- **Backend API**: Express.js (Node.js)
- **Authentication**: Supabase Auth
- **Database**: Supabase PostgreSQL
- **Storage**: Supabase Storage
- **Realtime**: Supabase Realtime / BroadcastChannel

## Base URLs

| Environment | Frontend | API Base URL |
|-------------|----------|--------------|
| Development | http://localhost:3000 | http://localhost:4000/api/v1 |
| Production  | https://photo-booth-eight-omega.vercel.app | https://api.togetherbooth.com/api/v1 |

## Authentication

All protected endpoints require a valid Supabase access token in the Authorization header:

```
Authorization: Bearer <supabase_access_token>
```

The frontend obtains the token from Supabase Auth and attaches it to API requests.

### Public Endpoints
- `GET /health` - Health check
- `GET /api/v1/health` - API health check
- `GET /api/v1/invites/:token` - Validate invitation
- `POST /api/v1/invites/:token/join` - Join as guest

### Protected Endpoints
All other endpoints require authentication.

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": [] // Optional validation details
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `INVALID_TOKEN` | 401 | Token expired or malformed |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `CONFLICT` | 409 | Resource conflict |
| `INTERNAL_ERROR` | 500 | Server error |
| `CONFIG_ERROR` | 500 | Server configuration error |
| `INVALID_INVITATION` | 404 | Invalid invitation token |
| `EXPIRED` | 410 | Invitation expired |
| `FULL` | 409 | Room is full |
| `UNAVAILABLE` | 400 | Room not available |
| `PROFILE_NOT_FOUND` | 401 | User profile not found |
| `AUTH_ERROR` | 401 | Authentication failed |

## API Endpoints

### Health Check
- `GET /health` - Service health check
- `GET /api/v1/health` - API health check

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/auth/session` | Get current session (requires auth) |

> **Note**: Sign in, sign up, and sign out are handled directly via Supabase Auth from the frontend. The Express.js backend only provides session verification via `/api/v1/auth/session`.

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/profile` | Get current user profile |
| PATCH | `/api/v1/profile` | Update profile |
| POST | `/api/v1/profile/avatar` | Upload avatar |

### Couples
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/couples` | Get current user's couple |
| POST | `/api/v1/couples` | Create couple space |
| GET | `/api/v1/couples/:coupleId` | Get couple details |
| PATCH | `/api/v1/couples/:coupleId` | Update couple |
| POST | `/api/v1/couples/invites` | Create partner invitation |
| GET | `/api/v1/couples/invites/:token` | Validate invitation |
| POST | `/api/v1/couples/invites/:token/accept` | Accept invitation |

### Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/rooms` | Create photobooth room |
| GET | `/api/v1/rooms/:roomId` | Get room details |
| POST | `/api/v1/rooms/:roomId/join` | Join room |
| POST | `/api/v1/rooms/:roomId/leave` | Leave room |
| GET | `/api/v1/rooms/:roomId/participants` | List participants |

### Invitations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/invites/:token` | Validate invitation |
| POST | `/api/v1/invites/:token/join` | Join as guest |

### Photos
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/photos` | Upload photo (JSON body with dataUrl) |
| GET | `/api/v1/photos` | List photos (paginated) |
| GET | `/api/v1/photos/:photoId` | Get photo details |
| PATCH | `/api/v1/photos/:photoId` | Update photo (caption) |
| DELETE | `/api/v1/photos/:photoId` | Delete photo (soft delete) |
| POST | `/api/v1/photos/:photoId/favorite` | Toggle favorite |

#### Photo Upload Request Body
```json
{
  "coupleId": "uuid",
  "sessionId": "uuid (optional)",
  "dataUrl": "data:image/jpeg;base64,...",
  "caption": "string (optional, max 500)",
  "layout": "side_by_side (optional)",
  "filter": "natural|warm|bw (optional)",
  "capturedAt": "ISO 8601 datetime"
}
```

### Albums
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/albums` | Create album |
| GET | `/api/v1/albums` | List albums |
| GET | `/api/v1/albums/:albumId` | Get album with photos |
| PATCH | `/api/v1/albums/:albumId` | Update album |
| DELETE | `/api/v1/albums/:albumId` | Delete album |
| POST | `/api/v1/albums/:albumId/photos` | Add photo to album |
| DELETE | `/api/v1/albums/:albumId/photos/:photoId` | Remove photo from album |

### Health Check
```bash
GET /health
GET /api/v1/health
```

Response:
```json
{
  "success": true,
  "data": { "status": "ok", "timestamp": "2024-01-15T10:30:00.000Z" }
}
```

## Error Format

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable description",
    "details": [] // Optional validation details
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `INVALID_TOKEN` | 401 | Token expired or malformed |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `CONFLICT` | 409 | Resource conflict |
| `INTERNAL_ERROR` | 500 | Server error |

## Rate Limiting

API endpoints are rate-limited:
- Auth endpoints: 10 requests/minute
- General API: 100 requests/minute
- Photo upload: 10 requests/minute

## Webhooks

Not currently implemented.

## SDKs / Client Libraries

### JavaScript/TypeScript
```typescript
import { apiClient } from "@/lib/api-client";

// Health check
const health = await apiClient.healthCheck();

// Authentication (via Supabase Auth directly)
// await supabase.auth.signInWithPassword({ email, password });
// await supabase.auth.signUp({ email, password });
// await supabase.auth.signOut();

// Get session from Express backend
const session = await apiClient.getSession();

// Profile
const profile = await apiClient.getProfile();
await apiClient.updateProfile({ display_name: "New Name" });
await apiClient.uploadAvatar(dataUrl);

// Rooms
const room = await apiClient.createRoom({ mode: "guest", displayName: "Alex" });
await apiClient.joinRoom(roomId, "Alex", token);
await apiClient.leaveRoom(roomId);

// Invitations
const invite = await apiClient.validateInvite(token);
await apiClient.joinInvite(token, "Alex");

// Photos
const photo = await apiClient.uploadPhoto({
  coupleId: "uuid",
  dataUrl: "data:image/jpeg;base64,...",
  caption: "Our moment",
  layout: "side_by_side",
  filter: "natural",
  capturedAt: new Date().toISOString()
});
const photos = await apiClient.getPhotos(coupleId);
await apiClient.toggleFavorite(photoId);

// Albums
const album = await apiClient.createAlbum({ coupleId: "uuid", title: "Our Trip" });
const albums = await apiClient.getAlbums(coupleId);

// Couples
const couple = await apiClient.getCouple();
await apiClient.createCouple();
await apiClient.updateCouple(coupleId, { anniversary_date: "2024-01-15" });
```

## Webhooks

Not currently implemented.

## Versioning

API versioning is done via URL prefix: `/api/v1/`

Breaking changes will result in a new version (e.g., `/api/v2/`).

## Support

For API issues, check:
1. Error code and message
2. Request/response logs
2. Supabase dashboard for database issues
3. Vercel/Express logs for server errors