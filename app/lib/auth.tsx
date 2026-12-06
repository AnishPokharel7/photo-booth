"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { AuthState } from "@/types";
import { apiClient, ApiError } from "@/lib/api-client";

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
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
        const response = await apiClient.getSession() as { user: any; couple: any } | null;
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
    } catch {
      setState({
        user: null,
        couple: null,
        loading: false,
        error: "Failed to load session",
      });
    }
  };

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    if (!supabase) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    // Initial session fetch
    refreshSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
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
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    
    try {
      const supabase = createSupabaseBrowser();
      if (!supabase) throw new Error("Supabase client not available");
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      await refreshSession();
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error: error instanceof Error ? error.message : "Sign in failed" }));
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    
    try {
      const supabase = createSupabaseBrowser();
      if (!supabase) throw new Error("Supabase client not available");
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      await refreshSession();
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error: error instanceof Error ? error.message : "Sign up failed" }));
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