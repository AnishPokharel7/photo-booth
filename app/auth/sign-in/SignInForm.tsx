"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";

interface SignInFormProps {
  redirectTo: string;
}

export function SignInForm({ redirectTo }: SignInFormProps) {
  const router = useRouter();
  const { signIn } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Invalid email format";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 8) newErrors.password = "Password must be at least 8 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signIn(email, password);
      showToast({ type: "success", title: "Welcome back!", message: "You have been signed in." });
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Sign in failed";
      setServerError(errorMessage);
      showToast({ type: "error", title: "Sign in failed", message: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8 md:mb-10">
          <Link href="/" className="font-display font-medium text-2xl md:text-3xl text-foreground hover:opacity-80 transition-opacity inline-block mb-6">
            Together Booth
          </Link>
          <h1 className="font-display font-semibold text-3xl md:text-4xl text-charcoal mb-3">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your shared space</p>
        </div>

        <Card variant="outlined" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {serverError && (
              <div className="p-3 rounded-lg bg-rose-light text-rose text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {serverError}
              </div>
            )}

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
              autoComplete="current-password"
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
            />
            
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                />
                <span className="text-sm text-muted-foreground">Remember me</span>
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium text-accent hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isLoading}>
              Sign in
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/auth/sign-up" className="font-medium text-accent hover:underline">
                Create one
              </Link>
            </p>
          </div>
        </Card>

        <p className="mt-8 text-center text-xs text-muted-foreground/60">
          By signing in, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-foreground">Terms</Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>
        </p>
      </div>
    </PublicLayout>
  );
}