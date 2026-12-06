import { type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";
export declare function getSupabaseAdmin(): SupabaseClient<Database>;
export declare function createSupabaseServerClient(): Promise<SupabaseClient<Database>>;
export declare function createSupabaseBrowserClient(): SupabaseClient<Database>;
//# sourceMappingURL=supabase.d.ts.map