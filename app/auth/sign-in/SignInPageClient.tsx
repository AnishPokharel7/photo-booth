"use client";

import { useSearchParams } from "next/navigation";
import { SignInForm } from "./SignInForm";

export function SignInPageClient() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  return <SignInForm redirectTo={redirectTo} />;
}