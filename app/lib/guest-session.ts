export interface GuestSession {
  roomId: string;
  guestSessionId: string;
  displayName: string;
  joinedAt: string;
}

const GUEST_SESSION_KEY = "together-booth.guest-session";

export function getGuestSession(): GuestSession | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(GUEST_SESSION_KEY);
    return value ? (JSON.parse(value) as GuestSession) : null;
  } catch {
    return null;
  }
}

export function setGuestSession(session: GuestSession) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));
}

export function clearGuestSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GUEST_SESSION_KEY);
}

export function getGuestSessionForRoom(roomId: string): GuestSession | null {
  const session = getGuestSession();
  if (session && session.roomId === roomId) {
    return session;
  }
  return null;
}