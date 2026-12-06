"use client";

import { ReactNode } from "react";
import { Header } from "../Header";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-16 md:pt-20" id="main-content">
        <div className="container-page section-padding">
          {children}
        </div>
      </main>
    </div>
  );
}