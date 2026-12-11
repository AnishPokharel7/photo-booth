"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, Link as LinkIcon, Copy, Check, AlertCircle, Share2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { apiClient } from "@/lib/api-client";
import { setGuestSession } from "@/lib/guest-session";

type BoothMode = "guest" | "registered";

interface CreatedRoom {
  id: string;
  inviteLink: string;
  inviteToken: string;
  participant?: {
    id: string;
    guest_session_id: string | null;
    display_name: string;
  };
}

export default function CreateBoothPage() {
  const router = useRouter();
  const { user, couple } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<BoothMode>(couple ? "registered" : "guest");
  const [displayName, setDisplayName] = useState(user?.display_name || "");
  const [isCreating, setIsCreating] = useState(false);
  const [createdRoom, setCreatedRoom] = useState<CreatedRoom | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "guest" && !displayName.trim()) {
      setError("Please enter your name");
      return;
    }

    setIsCreating(true);

      try {
      const data = await apiClient.createRoom({
        mode,
        displayName: displayName.trim(),
        coupleId: mode === "registered" ? couple?.id : undefined,
      }) as { room: { id: string }; inviteLink: string; inviteToken: string; participant?: { id: string; guest_session_id: string | null; display_name: string } };

      setCreatedRoom({
        id: data.room.id,
        inviteLink: data.inviteLink,
        inviteToken: data.inviteToken,
        participant: data.participant,
      });
      showToast({ type: "success", title: "Booth created!", message: "Share the link with your partner." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create booth. Please try again.");
      showToast({ type: "error", title: "Creation failed", message: err instanceof Error ? err.message : "Please try again." });
    } finally {
      setIsCreating(false);
    }
  };

  const copyLink = async () => {
    if (!createdRoom) return;
    try {
      await navigator.clipboard.writeText(createdRoom.inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({ type: "error", title: "Copy failed", message: "Please copy the link manually." });
    }
  };

  const shareLink = async () => {
    if (!createdRoom) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Join my Together Booth",
          text: "Let's take a photo together!",
          url: createdRoom.inviteLink,
        });
      } else {
        copyLink();
      }
    } catch {
      copyLink();
    }
  };

  if (createdRoom) {
    return (
      <AppLayout>
        <PageHeader title="Your booth is ready" description="Share this private link with your partner" />

        <div className="max-w-2xl mx-auto space-y-6">
          <Card variant="outlined" padding="lg">
            <CardHeader>
              <CardTitle>Invitation link</CardTitle>
              <CardDescription>
                Send this link to your partner. They can join from any device without creating an account.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={createdRoom.inviteLink}
                  className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-sm font-mono text-charcoal"
                  aria-label="Invitation link"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                  onClick={copyLink}
                  aria-label={copied ? "Copied" : "Copy link"}
                >
                  {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={copyLink} className="gap-2">
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {copied ? "Copied!" : "Copy link"}
                </Button>
                <Button variant="secondary" onClick={shareLink} className="gap-2">
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </Button>
                <button
                  onClick={() => {
                    if (createdRoom.participant?.guest_session_id) {
                      setGuestSession({
                        roomId: createdRoom.id,
                        guestSessionId: createdRoom.participant.guest_session_id,
                        displayName: createdRoom.participant.display_name,
                        joinedAt: new Date().toISOString(),
                      });
                    }
                    router.push(`/booth/${createdRoom.id}`);
                  }}
                  className="gap-2"
                >
                  <Button variant="primary" className="gap-2">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Enter booth
                  </Button>
                </button>
              </div>
            </CardContent>
          </Card>

          <Card variant="outlined" padding="lg">
            <CardHeader>
              <CardTitle>How it works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-accent">1</span>
                </div>
                <p className="text-muted-foreground"><strong>Share the link</strong> with your partner via message, email, or any way you like.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-accent">2</span>
                </div>
                <p className="text-muted-foreground"><strong>They click the link</strong> and enter their name to join the booth.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-accent">3</span>
                </div>
                <p className="text-muted-foreground"><strong>You both grant camera access</strong> and see each other live.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-accent">4</span>
                </div>
                <p className="text-muted-foreground"><strong>Count down together</strong> and capture your shared moment.</p>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link href="/booth/new">
              <Button variant="ghost">Create another booth</Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Create a booth"
        description="Start a private photobooth session for two"
      />

      <div className="max-w-2xl mx-auto space-y-6">
        {!user && (
          <Card variant="outlined" padding="md">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-medium text-charcoal">Not signed in</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    You can create a guest booth, but your photos won&apos;t be saved to a permanent gallery.
                    <Link href="/auth/sign-in" className="text-accent hover:underline ml-1">Sign in</Link>{" "}
                    or{" "}
                    <Link href="/auth/sign-up" className="text-accent hover:underline">create an account</Link>
                    to save memories forever.
                  </p>
              </div>
            </div>
          </Card>
        )}

        <Card variant="outlined" padding="lg">
          <form onSubmit={handleCreate} className="space-y-6" noValidate>
            <div className="space-y-3">
              <label className="font-medium text-charcoal">Choose your experience</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode("guest")}
                  className={`relative p-4 rounded-lg border-2 transition-all ${
                    mode === "guest"
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-stone"
                  }`}>
                    <input
                      type="radio"
                      name="mode"
                      value="guest"
                      checked={mode === "guest"}
                      onChange={() => setMode("guest")}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <Camera className="h-6 w-6 text-charcoal" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-charcoal">Guest booth</p>
                        <p className="text-sm text-muted-foreground">No account needed. Photos download only.</p>
                      </div>
                    </div>
                  </button>
                <button
                  type="button"
                  onClick={() => setMode("registered")}
                  disabled={!user}
                  className={`relative p-4 rounded-lg border-2 transition-all ${
                    mode === "registered"
                      ? "border-accent bg-accent/5"
                      : !user
                      ? "border-border opacity-50 cursor-not-allowed"
                      : "border-border hover:border-stone"
                  }`}>
                    <input
                      type="radio"
                      name="mode"
                      value="registered"
                      checked={mode === "registered"}
                      onChange={() => setMode("registered")}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <LinkIcon className="h-6 w-6 text-charcoal" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-charcoal">Registered booth</p>
                        <p className="text-sm text-muted-foreground">Photos saved to your shared gallery.</p>
                      </div>
                    </div>
                    {!user && <span className="absolute top-2 right-2 text-xs text-muted-foreground">Sign in required</span>}
                  </button>
              </div>
            </div>

            {mode === "guest" && (
              <Input
                label="Your name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                error={error || undefined}
                placeholder="Enter your name"
                autoComplete="name"
                disabled={isCreating}
                required
              />
            )}

            {error && (
              <div className="p-3 rounded-lg bg-rose-light text-rose text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={isCreating}>
              {isCreating ? "Creating..." : "Create booth"}
            </Button>
          </form>
        </Card>

        <Card variant="outlined" padding="lg">
          <CardHeader>
            <CardTitle>What happens next?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-sm font-medium text-accent">1</span>
              </div>
              <p className="text-muted-foreground">You&apos;ll get a private invitation link to share with your partner.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-sm font-medium text-accent">2</span>
              </div>
              <p className="text-muted-foreground">Your partner opens the link and joins from their device.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-sm font-medium text-accent">3</span>
              </div>
              <p className="text-muted-foreground">Both grant camera permission and see each other live.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                <span className="text-sm font-medium text-accent">4</span>
              </div>
              <p className="text-muted-foreground">Count down together and capture your shared photo.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}