function getConfiguredAppUrl(): string | null {
  const explicitUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (explicitUrl) {
    try {
      const url = new URL(explicitUrl);
      if (url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1") {
        return url.toString().replace(/\/$/, "");
      }
    } catch {
      // Invalid URL, ignore
    }
  }
  return null;
}

function getVercelUrl(): string | null {
  // Only use VERCEL_URL if we're in a Vercel preview deployment
  // and no explicit URL is configured
  if (process.env.VERCEL_URL && process.env.VERCEL_ENV === "preview") {
    try {
      const url = new URL(`https://${process.env.VERCEL_URL}`);
      return url.toString().replace(/\/$/, "");
    } catch {
      // Invalid VERCEL_URL, ignore
    }
  }
  return null;
}

export function getAppBaseUrl(): string {
  const configured = getConfiguredAppUrl();
  if (configured) return configured;

  const vercel = getVercelUrl();
  if (vercel) return vercel;

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  throw new Error(
    "Application base URL is not configured. " +
    "Set NEXT_PUBLIC_APP_URL (or APP_URL) environment variable. " +
    "For production, use https://photo-booth-eight-omega.vercel.app"
  );
}

export function createInvitationUrl(token: string): string {
  const baseUrl = getAppBaseUrl();
  return `${baseUrl}/invite/${token}`;
}

export function createBoothUrl(roomId: string): string {
  const baseUrl = getAppBaseUrl();
  return `${baseUrl}/booth/${roomId}`;
}