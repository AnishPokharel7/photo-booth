"use client";

import { ReactNode, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Header } from "../Header";
import { Layout, Menu, X, LogOut, User, Camera, Images, Settings, Heart } from "lucide-react";
import { LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Layout },
  { href: "/booth/new", label: "Start a booth", icon: Camera, primary: true },
  { href: "/memories", label: "Memories", icon: Images },
  { href: "/albums", label: "Albums", icon: Heart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, loading, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex pt-16 md:pt-20">
          <aside
            className="fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 -translate-x-full"
            aria-label="Main navigation"
          >
            <nav className="flex flex-col h-full p-4 md:p-6 space-y-2">
              <div className="animate-pulse space-y-2">
                <div className="h-10 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-10 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-10 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-10 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-10 bg-muted rounded-lg" aria-hidden="true" />
              </div>
            </nav>
          </aside>
          <main className="flex-1 lg:ml-0 min-w-0" id="main-content">
            <div className="w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
              <div className="animate-pulse space-y-6">
                <div className="h-8 w-1/3 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-6 w-1/4 bg-muted rounded-lg" aria-hidden="true" />
                <div className="h-32 bg-muted rounded-xl" aria-hidden="true" />
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <div className="flex-1 flex pt-16 md:pt-20">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-background border-r border-border transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-label="Main navigation"
        >
          <nav className="flex flex-col h-full p-4 md:p-6 space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background
                    ${item.primary
                      ? "bg-charcoal text-warm-white hover:bg-charcoal/90"
                      : isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }
                  `}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
            
            <div className="flex-1" />
            
            <div className="pt-4 border-t border-border">
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                }}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </nav>
        </aside>

        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <main className="flex-1 lg:ml-0 min-w-0" id="main-content">
          <div className="w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
            {children}
          </div>
        </main>
      </div>

      <button
        type="button"
        className="lg:hidden fixed bottom-6 right-6 z-40 p-3 rounded-full bg-charcoal text-warm-white shadow-lg hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        aria-expanded={isSidebarOpen}
        aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
        aria-controls="sidebar"
      >
        {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
    </div>
  );
}