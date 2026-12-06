"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.updateProfile = updateProfile;
exports.uploadAvatar = uploadAvatar;
const supabase_1 = require("../config/supabase");
const crypto_1 = require("crypto");
async function getProfile(userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
    if (error)
        return null;
    return data;
}
async function updateProfile(userId, updates) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("profiles")
        .update({
        ...updates,
        updated_at: new Date().toISOString(),
    })
        .eq("id", userId)
        .select()
        .single();
    if (error)
        return null;
    return data;
}
async function uploadAvatar(userId, dataUrl) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const base64Data = dataUrl.split(",")[1];
    const buffer = Buffer.from(base64Data, "base64");
    const avatarId = (0, crypto_1.randomBytes)(16).toString("base64url");
    const storagePath = `avatars/${avatarId}.jpg`;
    const { error: uploadError } = await admin.storage
        .from("avatars")
        .upload(storagePath, buffer, {
        contentType: "image/jpeg",
        upsert: false,
    });
    if (uploadError)
        throw uploadError;
    const { data, error } = await admin
        .from("profiles")
        .update({ avatar_path: storagePath, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select()
        .single();
    if (error) {
        await admin.storage.from("avatars").remove([storagePath]);
        throw error;
    }
    return data;
}
//# sourceMappingURL=profile.service.js.map