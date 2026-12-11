"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, MailCheck } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";

export default function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!displayName.trim()) newErrors.displayName = "Display name is required";
    else if (displayName.trim().length < 2) newErrors.displayName = "Display name must be at least 2 characters";
    if (!email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email format";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (!confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    if (!agreedToTerms) newErrors.terms = "You must agree to the terms and privacy policy";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await signUp(email, password, displayName.trim());
      if (result.needsConfirmation) {
        setNeedsConfirmation(true);
        showToast({ type: "success", title: "Check your email", message: "We've sent a confirmation link to your email address." });
      } else {
        showToast({ type: "success", title: "Account created!", message: "Welcome to Together Booth." });
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : (typeof err === "object" && err !== null && "message" in err ? String((err as any).message) : "Please try again or use a different email.");
      showToast({ type: "error", title: "Sign up failed", message: errorMessage });
      console.error("Signup error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (needsConfirmation) {
    return (
      <PublicLayout>
        <div className="w-full max-w-md mx-auto">
          <div className="text-center mb-8 md:mb-10">
            <Link href="/" className="font-display font-medium text-2xl md:text-3xl text-foreground hover:opacity-80 transition-opacity inline-block mb-6">
              Together Booth
            </Link>
            <div className="mx-auto mb-4 p-3 rounded-full bg-green-100 text-green-600 w-16 h-16 flex items-center justify-center">
              <MailCheck className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="font-display font-semibold text-3xl md:text-4xl text-charcoal mb-3">Check your email</h1>
            <p className="text-muted-foreground">We&apos;ve sent a confirmation link to <strong>{email}</strong></p>
            <p className="text-sm text-muted-foreground mt-2">Click the link in the email to verify your account and access your dashboard.</p>
          </div>

          <Card variant="outlined" padding="lg">
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Didn&apos;t receive the email? Check your spam folder or try again.
              </p>
              <Button variant="outline" className="w-full gap-2" onClick={() => setNeedsConfirmation(false)}>
                Resend confirmation email
              </Button>
              <Link href="/auth/sign-in" className="block text-center">
                <Button variant="ghost" className="w-full gap-2">
                  Already confirmed? Sign in
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8 md:mb-10">
          <Link href="/" className="font-display font-medium text-2xl md:text-3xl text-foreground hover:opacity-80 transition-opacity inline-block mb-6">
            Together Booth
          </Link>
          <h1 className="font-display font-semibold text-3xl md:text-4xl text-charcoal mb-3">Create your space</h1>
          <p className="text-muted-foreground">Start building memories with your person</p>
        </div>

        <Card variant="outlined" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Display name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={errors.displayName}
              placeholder="Your name"
              autoComplete="name"
              disabled={isLoading}
              leftIcon={<User className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
            />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={isLoading}
              leftIcon={<Mail className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
            />
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={isLoading}
              leftIcon={<Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
              hint="At least 8 characters"
            />
            <Input
              label="Confirm password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              placeholder="••••••••"
              autoComplete="new-password"
              disabled={isLoading}
              leftIcon={<Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
            />

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-border text-accent focus:ring-accent"
              />
              <span className="text-sm text-muted-foreground">
                I agree to the{" "}
                <Link href="/terms" className="text-accent hover:underline">Terms of Service</Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-accent hover:underline">Privacy Policy</Link>
              </span>
            </label>
            {errors.terms && <p className="text-sm text-rose">{errors.terms}</p>}

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              Create account
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/auth/sign-in" className="font-medium text-accent hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}