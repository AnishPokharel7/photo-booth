"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { Layout, Menu, X, LogOut, User, Camera, Images, Settings, Heart } from "lucide-react";

const publicNavLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#memories", label: "Memories" },
] as const;

function HeaderSignedIn({ user }: { user: { display_name: string } }) {
  return (
    <>
      <Link
        href="/dashboard"
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -mx-2 -my-1"
      >
        Dashboard
      </Link>
      <Link
        href="/booth/new"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-warm-white hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Start a booth
      </Link>
      <div className="relative">
        <button
          type="button"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          id="user-menu-button"
          aria-expanded="false"
          aria-haspopup="true"
          aria-label="User menu"
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">{user.display_name}</span>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <div
          className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-xl shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200"
          id="user-menu-dropdown"
          role="menu"
          aria-orientation="vertical"
        >
          <Link
            href="/settings"
            className="block px-4 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:bg-muted"
            role="menuitem"
          >
            Account settings
          </Link>
          <hr className="my-1 border-border" />
          <Link
            href="/auth/sign-in"
            className="block px-4 py-2 text-sm text-rose-500 hover:bg-muted focus-visible:outline-none focus-visible:bg-muted"
            role="menuitem"
            onClick={() => {}}
          >
            Sign out
          </Link>
        </div>
      </div>
    </>
  );
}

function HeaderSignedOut() {
  return (
    <>
      <Link
        href="/auth/sign-in"
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -mx-2 -my-1"
      >
        Sign in
      </Link>
      <Link
        href="/booth/new"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-warm-white hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Start a booth
      </Link>
    </>
  );
}

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, loading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <header
        className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border"
        role="banner"
      >
        <div className="container-page">
          <nav className="flex items-center justify-between h-16 md:h-20" aria-label="Main navigation">
            <Link
              href="/"
              className="font-display font-medium text-[clamp(1rem,4vw,1.25rem)] md:text-2xl text-foreground hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -ml-2 -mt-1 -mb-1"
              aria-label="Together Booth home"
            >
              Together Booth
            </Link>
            <div className="hidden md:flex md:items-center md:gap-8">
              <div className="flex items-center gap-8">
                {publicNavLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -mx-2 -my-1"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="animate-pulse flex items-center gap-3">
                <div className="h-8 w-24 bg-muted rounded-full" aria-hidden="true" />
                <div className="h-8 w-24 bg-muted rounded-full" aria-hidden="true" />
              </div>
            </div>
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              disabled
              aria-label="Menu (loading)"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </nav>
        </div>
      </header>
    );
  }

  const isSignedIn = !!user;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/90 backdrop-blur-sm border-b border-border"
          : "bg-transparent"
      }`}
      role="banner"
    >
      <div className="container-page">
        <nav
          className="flex items-center justify-between h-16 md:h-20"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            className="font-display font-medium text-[clamp(1rem,4vw,1.25rem)] md:text-2xl text-foreground hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -ml-2 -mt-1 -mb-1"
            aria-label="Together Booth home"
          >
            Together Booth
          </Link>

          <div className="hidden md:flex md:items-center md:gap-8">
            <div className="flex items-center gap-8">
              {publicNavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md px-2 py-1 -mx-2 -my-1"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {isSignedIn ? (
              <HeaderSignedIn user={user} />
            ) : (
              <HeaderSignedOut />
            )}
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </nav>

        <div
          id="mobile-menu"
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="py-4 space-y-3 border-t border-border">
            {publicNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-2 py-3 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isSignedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="block px-2 py-3 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/booth/new"
                  className="block px-2 py-3 text-base font-medium text-warm-white bg-charcoal rounded-lg text-center hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background mt-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Start a booth
                </Link>
                <Link
                  href="/auth/sign-in"
                  className="block px-2 py-3 text-base font-medium text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign out
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/auth/sign-in"
                  className="block px-2 py-3 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/booth/new"
                  className="block px-2 py-3 text-base font-medium text-warm-white bg-charcoal rounded-lg text-center hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background mt-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Start a booth
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}