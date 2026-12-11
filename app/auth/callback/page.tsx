"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { CheckCircle, AlertCircle, Mail } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const error = searchParams.get("error");
      const errorDescription = searchParams.get("error_description");
      const next = searchParams.get("next") || "/dashboard";

      if (error) {
        setState("error");
        setMessage(errorDescription || "Authentication failed. Please try again.");
        showToast({ type: "error", title: "Authentication failed", message: errorDescription || "Please try again." });
        return;
      }

      if (!code) {
        setState("error");
        setMessage("No confirmation code provided. Please try signing in again.");
        showToast({ type: "error", title: "Invalid link", message: "No confirmation code provided." });
        return;
      }

      try {
        const supabase = createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);

        if (sessionError) {
          throw sessionError;
        }

        setState("success");
        setMessage("Email confirmed! Redirecting to your dashboard...");

        setTimeout(() => {
          router.push(next);
          router.refresh();
        }, 1500);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to confirm email";
        setState("error");
        setMessage(errorMessage);
        showToast({ type: "error", title: "Confirmation failed", message: errorMessage });
      }
    };

    handleCallback();
  }, [searchParams, router, showToast]);

  if (state === "loading") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-3 border-accent border-t-transparent mx-auto mb-6" aria-label="Confirming email" />
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Confirming your email...</h1>
          <p className="text-muted-foreground">Please wait while we verify your account</p>
        </div>
      </PublicLayout>
    );
  }

  if (state === "success") {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto text-center py-12">
          <div className="mx-auto mb-6 p-3 rounded-full bg-green-100 text-green-600">
            <CheckCircle className="h-10 w-10" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Email confirmed!</h1>
          <p className="text-muted-foreground mb-6">Welcome to Together Booth. Redirecting...</p>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 p-3 rounded-full bg-rose-light text-rose w-16 h-16 flex items-center justify-center">
            <AlertCircle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Confirmation failed</h1>
          <p className="text-muted-foreground">{message}</p>
        </div>

        <Card variant="outlined" padding="lg">
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              The confirmation link may have expired or already been used.
            </p>
            <Link href="/auth/sign-in" className="block">
              <Button variant="primary" className="w-full gap-2" size="lg">
                <Mail className="h-5 w-5" aria-hidden="true" />
                Sign in instead
              </Button>
            </Link>
            <Link href="/auth/sign-up" className="block">
              <Button variant="outline" className="w-full gap-2" size="lg">
                Create a new account
              </Button>
            </Link>
            <Link href="/" className="block text-center">
              <Button variant="ghost" className="w-full gap-2" size="lg">
                Back to home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-3 border-accent border-t-transparent" aria-label="Loading" />
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}