"use client";

import { Suspense } from "react";
import { SignInPageClient } from "./SignInPageClient";

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" aria-label="Loading" /></div>}>
      <SignInPageClient />
    </Suspense>
  );
}