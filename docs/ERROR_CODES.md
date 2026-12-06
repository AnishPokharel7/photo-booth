# Error Codes Reference

## Overview

All API errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": [] // Optional validation details
  }
}
```

## HTTP Status Codes

| Status | Meaning |
|--------|---------|
| 200 | OK - Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 410 | Gone - Resource expired/deleted |
| 422 | Unprocessable Entity - Validation failed |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

## Error Codes

### Authentication Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid authorization header | No Authorization header or malformed |
| `INVALID_TOKEN` | 401 | Invalid or expired token | JWT expired, malformed, or revoked |
| `AUTH_ERROR` | 401 | Authentication failed | Generic auth failure |
| `SESSION_EXPIRED` | 401 | Session expired | Access token expired |
| `INVALID_CREDENTIALS` | 401 | Invalid email or password | Wrong email/password |
| `EMAIL_IN_USE` | 409 | Email already registered | Account exists |

### Authorization Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `FORBIDDEN` | 403 | Insufficient permissions | Not authorized for this resource |
| `NOT_COUPLE_MEMBER` | 403 | Not a member of this couple | User not part of couple |
| `NOT_ROOM_PARTICIPANT` | 403 | Not a room participant | User not in room |
| `NOT_PHOTO_OWNER` | 403 | Not photo owner | Not creator or couple member |
| `NOT_ALBUM_OWNER` | 403 | Not album owner | Not couple member |

### Validation Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data | Request body failed validation |
| `MISSING_FIELD` | 400 | Field is required | Required field missing |
| `INVALID_FORMAT` | 400 | Invalid format | Field format incorrect |
| `INVALID_UUID` | 400 | Invalid UUID format | Malformed UUID |
| `INVALID_EMAIL` | 400 | Invalid email format | Malformed email |
| `PASSWORD_TOO_SHORT` | 400 | Password too short | Min 8 characters |
| `FILE_TOO_LARGE` | 400 | File too large | Max 10MB for photos |
| `INVALID_FILE_TYPE` | 400 | Invalid file type | Must be image |

### Resource Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `NOT_FOUND` | 404 | Resource not found | Resource doesn't exist |
| `COUPLE_NOT_FOUND` | 404 | Couple not found | Couple ID invalid |
| `ROOM_NOT_FOUND` | 404 | Room not found | Room ID invalid |
| `PHOTO_NOT_FOUND` | 404 | Photo not found | Photo ID invalid |
| `ALBUM_NOT_FOUND` | 404 | Album not found | Album ID invalid |
| `INVITATION_NOT_FOUND` | 404 | Invitation not found | Token invalid |
| `USER_NOT_FOUND` | 404 | User not found | Profile missing |

### Conflict Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `CONFLICT` | 409 | Resource conflict | Duplicate resource |
| `EMAIL_IN_USE` | 409 | Email already registered | Account exists |
| `ALREADY_IN_ROOM` | 409 | Already in room | User already joined |
| `BOOTH_FULL` | 409 | Booth is full | Max 2 participants |
| `PHOTO_ALREADY_IN_ALBUM` | 409 | Photo already in album | Duplicate in album |
| `DUPLICATE_INVITATION` | 409 | Invitation already exists | Pending invite exists |

### Invitation/Room Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `INVALID_INVITATION` | 404 | Invalid invitation | Token invalid/malformed |
| `INVITATION_EXPIRED` | 410 | Invitation expired | Token expired |
| `INVITATION_REVOKED` | 410 | Invitation revoked | Token revoked |
| `INVITATION_ACCEPTED` | 410 | Already accepted | Already used |
| `BOOTH_FULL` | 409 | Booth is full | Max 2 participants |
| `ROOM_NOT_ACTIVE` | 400 | Room not active | Status not waiting/active |
| `ROOM_EXPIRED` | 410 | Room expired | Past expires_at |
| `ROOM_CLOSED` | 400 | Room closed | Status closed |
| `ALREADY_JOINED` | 409 | Already joined | User already in room |

### File/Storage Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `UPLOAD_FAILED` | 500 | Upload failed | Storage upload error |
| `FILE_TOO_LARGE` | 400 | File too large | Exceeds size limit |
| `INVALID_FILE_TYPE` | 400 | Invalid file type | Not an image |
| `STORAGE_QUOTA_EXCEEDED` | 507 | Storage full | Bucket quota exceeded |
| `SIGNED_URL_FAILED` | 500 | Signed URL failed | Storage auth error |

### Database Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `DATABASE_ERROR` | 500 | Database error | Query failed |
| `CONSTRAINT_VIOLATION` | 409 | Constraint violation | FK/unique constraint |
| `RLS_POLICY_VIOLATION` | 403 | Policy violation | RLS blocked operation |
| `FOREIGN_KEY_VIOLATION` | 400 | Invalid reference | FK constraint failed |

### WebRTC/Realtime Errors

| Code | HTTP Status | Message | Description |
|------|-------------|---------|-------------|
| `SIGNALING_FAILED` | 500 | Signaling failed | Realtime channel error |
| `ICE_CANDIDATE_FAILED` | 500 | ICE failed | ICE candidate error |
| `CONNECTION_FAILED` | 500 | Connection failed | WebRTC connection error |
| `PEER_DISCONNECTED` | 410 | Peer disconnected | Partner left |

## Frontend Error Handling

```typescript
try {
  const result = await apiClient.uploadPhoto(data);
} catch (error) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'FILE_TOO_LARGE':
        showToast('File too large (max 10MB)');
        break;
      case 'INVALID_FILE_TYPE':
        showToast('Only images allowed');
        break;
      case 'UNAUTHORIZED':
        redirectToSignIn();
        break;
      default:
        showToast(error.message);
    }
  }
}
```

## Error Response Examples

### Validation Error (400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": [
      { "field": "email", "message": "Invalid email format" },
      { "field": "password", "message": "Password must be at least 8 characters" }
    ]
  }
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Invalid or expired token"
  }
}
```

### Forbidden (403)
```json
{
  "success": false,
  "error": {
    "code": "NOT_COUPLE_MEMBER",
    "message": "You are not a member of this couple"
  }
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": {
    "code": "PHOTO_NOT_FOUND",
    "message": "Photo not found"
  }
}
```

### Conflict (409)
```json
{
  "success": false,
  "error": {
    "code": "BOOTH_FULL",
    "message": "Booth is full"
  }
}
```

### Server Error (500)
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred"
  }
}
```

## Client-Side Error Handling

```typescript
class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Usage
try {
  await apiClient.uploadPhoto(data);
} catch (error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      router.push('/auth/sign-in');
    } else if (error.status === 413) {
      toast.error('File too large');
    } else {
      toast.error(error.message);
    }
  }
}
```

## Retry Logic

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    
    // Don't retry client errors (4xx)
    if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
      throw error;
    }
    
    await new Promise(r => setTimeout(r, delay));
    return withRetry(fn, retries - 1, delay * 2);
  }
}
```

## Logging Errors

```typescript
// Server-side logging
console.error('API Error:', {
  code: error.code,
  message: error.message,
  statusCode: error.statusCode,
  path: req.path,
  method: req.method,
  userId: req.user?.id,
  timestamp: new Date().toISOString(),
  stack: error.stack
});
```