"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSupabaseAdmin = getSupabaseAdmin;
exports.createSupabaseServerClient = createSupabaseServerClient;
exports.createSupabaseBrowserClient = createSupabaseBrowserClient;
const supabase_js_1 = require("@supabase/supabase-js");
const env_1 = require("./env");
// Create the admin client at module level with proper typing
const supabaseAdminClient = (0, supabase_js_1.createClient)(env_1.env.supabaseUrl, env_1.env.supabaseServiceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});
function getSupabaseAdmin() {
    return supabaseAdminClient;
}
// For compatibility with existing code
async function createSupabaseServerClient() {
    return (0, supabase_js_1.createClient)(env_1.env.supabaseUrl, env_1.env.supabaseAnonKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}
function createSupabaseBrowserClient() {
    return (0, supabase_js_1.createClient)(env_1.env.supabaseUrl, env_1.env.supabaseAnonKey, {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
        },
    });
}
//# sourceMappingURL=supabase.js.map