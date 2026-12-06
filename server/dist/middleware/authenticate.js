"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
const supabase_1 = require("../config/supabase");
async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({
            success: false,
            error: { code: "UNAUTHORIZED", message: "Missing or invalid authorization header" },
        });
        return;
    }
    const token = authHeader.slice(7);
    try {
        const admin = (0, supabase_1.getSupabaseAdmin)();
        const { data: { user }, error: userError } = await admin.auth.getUser(token);
        if (userError || !user) {
            res.status(401).json({
                success: false,
                error: { code: "INVALID_TOKEN", message: "Invalid or expired token" },
            });
            return;
        }
        // Fetch profile
        const { data: profile, error: profileError } = await admin
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();
        if (profileError || !profile) {
            res.status(401).json({
                success: false,
                error: { code: "PROFILE_NOT_FOUND", message: "User profile not found" },
            });
            return;
        }
        // Fetch couple if exists
        const { data: couple } = await admin
            .from("couples")
            .select("*")
            .or(`partner_one_id.eq.${user.id},partner_two_id.eq.${user.id}`)
            .maybeSingle();
        req.user = profile;
        req.couple = couple || null;
        next();
    }
    catch (error) {
        console.error("Authentication error:", error);
        res.status(401).json({
            success: false,
            error: { code: "AUTH_ERROR", message: "Authentication failed" },
        });
    }
}
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        next();
        return;
    }
    authenticate(req, res, next);
}
//# sourceMappingURL=authenticate.js.map