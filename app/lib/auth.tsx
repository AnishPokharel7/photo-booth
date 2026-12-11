"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { AuthState } from "@/types";
import { apiClient } from "@/lib/api-client";
import type { User, Couple } from "@/types";

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function createSupabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createBrowserClient(url, anonKey);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    couple: null,
    loading: true,
    error: null,
  });

  const refreshSession = async () => {
    const supabase = createSupabaseBrowser();
    if (!supabase) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true }));
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const response = await apiClient.getSession() as { user: User; couple: Couple | null } | null;
        if (response) {
          setState({
            user: response.user || null,
            couple: response.couple || null,
            loading: false,
            error: null,
          });
          return;
        }
      }
      setState({
        user: null,
        couple: null,
        loading: false,
        error: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load session";
      setState({
        user: null,
        couple: null,
        loading: false,
        error: errorMessage,
      });
    }
  };

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    if (!supabase) {
      // Use a timeout to avoid synchronous setState in effect
      setTimeout(() => {
        setState((prev) => ({ ...prev, loading: false }));
      }, 0);
      return;
    }

    let mounted = true;

    // Initial session fetch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshSession().then(() => {
      if (!mounted) return;
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        if (session?.user) {
          refreshSession();
        }
      } else if (event === "SIGNED_OUT") {
        setState({
          user: null,
          couple: null,
          loading: false,
          error: null,
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    
    try {
      const supabase = createSupabaseBrowser();
      if (!supabase) throw new Error("Supabase client not available");
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      await refreshSession();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Sign in failed";
      setState((prev) => ({ ...prev, loading: false, error: errorMessage }));
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    
    try {
      const supabase = createSupabaseBrowser();
      if (!supabase) throw new Error("Supabase client not available");
      
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "");
      const redirectTo = `${appUrl}/auth/callback?next=/dashboard`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
          emailRedirectTo: redirectTo,
        },
      });
      
      if (error) {
        // Log full error for debugging
        console.error("Supabase signUp error:", JSON.stringify(error, null, 2));
        throw new Error(error.message || "Unknown signup error");
      }
      
      // Check if email confirmation is needed (no session created yet)
      const needsConfirmation = !data.session && data.user?.identities?.length === 0;
      
      if (data.session) {
        await refreshSession();
      }
      
      return { needsConfirmation };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Sign up failed";
      setState((prev) => ({ ...prev, loading: false, error: errorMessage }));
      throw error;
    }
  };

  const signOut = async () => {
    setState((prev) => ({ ...prev, loading: true }));
    
    try {
      const supabase = createSupabaseBrowser();
      if (!supabase) throw new Error("Supabase client not available");
      
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setState({
        user: null,
        couple: null,
        loading: false,
        error: null,
      });
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: "Sign out failed" }));
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, signIn, signUp, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}