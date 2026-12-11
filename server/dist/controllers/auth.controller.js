"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSessionHandler = getSessionHandler;
exports.signOutHandler = signOutHandler;
const supabase_1 = require("../config/supabase");
async function getSessionHandler(req, res) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                error: { code: "UNAUTHORIZED", message: "Missing or invalid authorization header" },
            });
            return;
        }
        const token = authHeader.slice(7);
        const admin = (0, supabase_1.getSupabaseAdmin)();
        const { data: { user }, error: userError } = await admin.auth.getUser(token);
        if (userError || !user) {
            res.status(401).json({
                success: false,
                error: { code: "INVALID_TOKEN", message: "Invalid or expired token" },
            });
            return;
        }
        const { data: profile, error: profileError } = await admin
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();
        if (profileError || !profile) {
            res.status(404).json({
                success: false,
                error: { code: "PROFILE_NOT_FOUND", message: "User profile not found" },
            });
            return;
        }
        const { data: couple } = await admin
            .from("couples")
            .select("*")
            .or(`partner_one_id.eq.${user.id},partner_two_id.eq.${user.id}`)
            .maybeSingle();
        const typedProfile = profile;
        const typedCouple = couple;
        res.json({
            success: true,
            data: {
                user: {
                    id: typedProfile.id,
                    display_name: typedProfile.display_name,
                    avatar_path: typedProfile.avatar_path,
                    email: user.email,
                },
                couple: typedCouple,
            },
        });
    }
    catch (error) {
        console.error("Get session error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get session" } });
    }
}
async function signOutHandler(req, res) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                error: { code: "UNAUTHORIZED", message: "Missing or invalid authorization header" },
            });
            return;
        }
        const token = authHeader.slice(7);
        const admin = (0, supabase_1.getSupabaseAdmin)();
        const { error } = await admin.auth.admin.signOut(token);
        if (error) {
            console.error("Sign out error:", error);
            res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to sign out" } });
            return;
        }
        res.json({ success: true, message: "Signed out successfully" });
    }
    catch (error) {
        console.error("Sign out error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to sign out" } });
    }
}
//# sourceMappingURL=auth.controller.js.map