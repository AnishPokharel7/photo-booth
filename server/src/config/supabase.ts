import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";
import { env } from "./env";

// Create the admin client at module level with proper typing
const supabaseAdminClient: SupabaseClient<Database> = createClient<Database>(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export function getSupabaseAdmin(): SupabaseClient<Database> {
  return supabaseAdminClient;
}

// For compatibility with existing code
export async function createSupabaseServerClient(): Promise<SupabaseClient<Database>> {
  return createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  return createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  });
}