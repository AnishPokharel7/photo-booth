"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, Link as LinkIcon, AlertCircle, Loader2, User, CheckCircle } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { apiClient, ApiError } from "@/lib/api-client";
import { setGuestSession } from "@/lib/guest-session";

type InviteStatus = "validating" | "valid" | "invalid" | "expired" | "full" | "joined";

interface InviteData {
  roomId: string;
  creatorName: string;
  status: InviteStatus;
  isRegistered: boolean;
}

interface JoinResponse {
  participant?: {
    id: string;
    guest_session_id: string | null;
    display_name: string;
  };
  room?: { id: string };
  success?: boolean;
}

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const token = params.token as string;

  const [status, setStatus] = useState<InviteStatus>("validating");
  const [inviteData, setInviteData] = useState<InviteData | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const validateInvite = async () => {
      try {
        const data = await apiClient.validateInvite(token) as InviteData;
        setInviteData(data);
        setStatus("valid");
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 404) setStatus("invalid");
          else if (err.status === 410) setStatus("expired");
          else if (err.status === 409) setStatus("full");
          else setStatus("invalid");
        } else {
          setStatus("invalid");
        }
      }
    };

    validateInvite();
  }, [token]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError("Please enter your name");
      return;
    }

    setIsJoining(true);

    try {
      const roomId = inviteData?.roomId || "";
      let data;
      if (user) {
        data = await apiClient.joinRoom(roomId, displayName.trim(), token);
      } else {
        data = await apiClient.joinInvite(token, displayName.trim());
      }
      
      // Store guest session for non-authenticated users
      if (!user && data && typeof data === "object") {
        const joinData = data as JoinResponse;
        if (joinData.participant?.guest_session_id) {
          setGuestSession({
            roomId,
            guestSessionId: joinData.participant.guest_session_id,
            displayName: displayName.trim(),
            joinedAt: new Date().toISOString(),
          });
        }
      }
      
      showToast({ type: "success", title: "Joined!", message: "Welcome to the booth." });
      router.push(`/booth/${roomId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join. Please try again.");
      showToast({ type: "error", title: "Join failed", message: err instanceof Error ? err.message : "Please try again." });
    } finally {
      setIsJoining(false);
    }
  };

  const handleSignInJoin = () => {
    router.push(`/auth/sign-in?redirect=/booth/${inviteData?.roomId}&token=${token}`);
  };

  if (status === "validating") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-3 border-accent border-t-transparent mx-auto mb-6" aria-label="Validating invitation" />
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Checking invitation...</h1>
          <p className="text-muted-foreground">Please wait while we verify your link</p>
        </div>
      </PublicLayout>
    );
  }

  if (status === "invalid") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="mx-auto mb-6 p-3 rounded-full bg-rose-light text-rose">
            <AlertCircle className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Invalid invitation</h1>
          <p className="text-muted-foreground mb-6">This invitation link is not valid or has been revoked.</p>
          <Link href="/">
            <Button variant="primary">Back to home</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  if (status === "expired") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="mx-auto mb-6 p-3 rounded-full bg-amber-100 text-amber-600">
            <AlertCircle className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Invitation expired</h1>
          <p className="text-muted-foreground mb-6">This invitation has expired. Ask your partner to create a new booth.</p>
          <Link href="/">
            <Button variant="primary">Back to home</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  if (status === "full") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="mx-auto mb-6 p-3 rounded-full bg-rose-light text-rose">
            <AlertCircle className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Booth is full</h1>
          <p className="text-muted-foreground mb-6">This booth already has two participants. You cannot join at this time.</p>
          <Link href="/">
            <Button variant="primary">Back to home</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  if (status === "joined") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="mx-auto mb-6 p-3 rounded-full bg-green-100 text-green-600">
            <CheckCircle className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Already joined</h1>
          <p className="text-muted-foreground mb-6">You&apos;re already in this booth.</p>
          {inviteData && (
            <Link href={`/booth/${inviteData.roomId}`}>
              <Button variant="primary">Go to booth</Button>
            </Link>
          )}
        </div>
      </PublicLayout>
    );
  }

  const isRegisteredInvite = inviteData?.isRegistered;

  return (
    <PublicLayout>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="font-display font-medium text-2xl md:text-3xl text-foreground hover:opacity-80 transition-opacity inline-block mb-6">
            Together Booth
          </Link>
          <div className="mx-auto mb-4 p-3 rounded-full bg-accent/10 text-accent w-16 h-16 flex items-center justify-center">
            <Camera className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-3xl text-charcoal mb-2">You&apos;re invited!</h1>
          <p className="text-muted-foreground">{inviteData?.creatorName} wants to take a photo together</p>
        </div>

        <Card variant="outlined" padding="lg">
          {isRegisteredInvite && user ? (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg flex items-center gap-3">
                <User className="h-6 w-6 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-medium text-charcoal">Signed in as {user.display_name}</p>
                  <p className="text-sm text-muted-foreground">Your photo will be saved to your shared gallery</p>
                </div>
              </div>
              <Button onClick={handleSignInJoin} className="w-full gap-2" size="lg" loading={isJoining}>
                <Camera className="h-5 w-5" aria-hidden="true" />
                Join booth
              </Button>
            </div>
          ) : isRegisteredInvite && !user ? (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-charcoal">Sign in to join</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        This is a registered couple&apos;s booth. Please sign in to join and save photos to your gallery.
                      </p>
                  </div>
                </div>
              </div>
              <Link href={`/auth/sign-in?redirect=/booth/${inviteData?.roomId}&token=${token}`}>
                <Button variant="primary" className="w-full gap-2" size="lg">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  Sign in to join
                </Button>
              </Link>
              <Link href={`/auth/sign-up?redirect=/booth/${inviteData?.roomId}&token=${token}`} className="block text-center">
                <Button variant="outline" className="w-full gap-2" size="lg">
                  Create account
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4" noValidate>
              <Input
                label="Your name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                error={error || undefined}
                placeholder="Enter your name"
                autoComplete="name"
                disabled={isJoining}
                required
                leftIcon={<User className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
              />
              <Button type="submit" className="w-full gap-2" size="lg" loading={isJoining}>
                <Camera className="h-5 w-5" aria-hidden="true" />
                Join as guest
              </Button>
              {user && (
                <p className="text-sm text-center text-muted-foreground">
                  Or <Link href={`/auth/sign-in?redirect=/booth/${inviteData?.roomId}&token=${token}`} className="text-accent hover:underline">sign in</Link> to save to your gallery
                </p>
              )}
            </form>
          )}

          <CardFooter className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              By joining, you agree to share your camera for this photo session.
              <Link href="/privacy" className="text-accent hover:underline ml-1">Privacy</Link>
            </p>
          </CardFooter>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground/60">
          New to Together Booth?{" "}
          <Link href="/" className="text-accent hover:underline">Learn more</Link>
        </p>
      </div>
    </PublicLayout>
  );
}