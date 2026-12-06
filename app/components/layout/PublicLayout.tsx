"use client";

import { ReactNode } from "react";
import { Header } from "../Header";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-16 md:pt-20" id="main-content">
        <div className="w-full max-w-md mx-auto px-4 md:px-6 py-8 md:py-12">
          {children}
        </div>
      </main>
    </div>
  );
}